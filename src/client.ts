import { FetchLayerError } from './errors';
import type {
  AboutProfileParams,
  AboutProfileResponse,
  FetchLayerClientOptions,
  FollowersParams,
  FollowersResponse,
  FollowingParams,
  FollowingResponse,
  JsonObject,
  PagedResponse,
  RequestOptions,
  SearchParams,
  SearchResponse,
  Tweet,
  TweetDetailParams,
  TweetDetailResponse,
  TweetQuotesParams,
  TweetQuotesResponse,
  TweetRepliesParams,
  TweetRepliesResponse,
  TweetThreadParams,
  TweetThreadResponse,
  TwitterEndpoint,
  UserProfileDetailsParams,
  UserProfileDetailsResponse,
  UserRepliesParams,
  UserRepliesResponse,
  UserTweetsParams,
  UserTweetsResponse,
  VerifiedFollowersParams,
  VerifiedFollowersResponse,
  VideoTranscriptParams,
  VideoTranscriptResponse,
} from './types';

export const DEFAULT_BASE_URL = 'https://api.fetchlayer.dev/twitter';
const DEFAULT_TIMEOUT_MS = 60_000;
const DEFAULT_MAX_RETRIES = 3;

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error('Aborted'));
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(signal?.reason ?? new Error('Aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });

function envKey(): string | undefined {
  return typeof process !== 'undefined' ? process.env?.FETCHLAYER_API_KEY : undefined;
}

function mergeSignals(primary: AbortSignal, secondary?: AbortSignal): AbortSignal {
  if (!secondary) return primary;
  if (secondary.aborted) return secondary;
  const controller = new AbortController();
  const abort = () => controller.abort();
  primary.addEventListener('abort', abort, { once: true });
  secondary.addEventListener('abort', abort, { once: true });
  return controller.signal;
}

function field(body: unknown, key: string): unknown {
  return body && typeof body === 'object' && key in body ? (body as Record<string, unknown>)[key] : undefined;
}

export interface WatchSearchOptions extends Omit<SearchParams, 'product' | 'cursor' | 'maxItems'> {
  /** Seconds between polls. Default 15. */
  intervalSeconds?: number;
  /**
   * Emit the tweets of the first poll too. Default false: the first poll only
   * marks what already exists, and you get tweets posted after you started.
   */
  emitInitial?: boolean;
  /** Ids remembered for de-duplication. Default 5000. */
  memory?: number;
  /** Stop after this many polls (useful for scripts and tests). Default: run until aborted. */
  maxPolls?: number;
  signal?: AbortSignal;
}

export class FetchLayerTwitter {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly userAgent: string;
  readonly timeoutMs: number;
  readonly maxRetries: number;

  private readonly fetchImpl: typeof globalThis.fetch;

  constructor(options: FetchLayerClientOptions = {}) {
    const key = (options.apiKey ?? envKey())?.trim();
    if (!key) {
      throw new Error('FetchLayer API key is required (pass apiKey or set FETCHLAYER_API_KEY).');
    }
    const fetchImpl = options.fetch ?? globalThis.fetch;
    if (!fetchImpl) {
      throw new Error('FetchLayer Twitter SDK requires a global fetch implementation or a custom fetch option.');
    }
    this.apiKey = key;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.fetchImpl = fetchImpl;
    this.userAgent = options.userAgent ?? '@fetchlayer/twitter';
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  }

  /** Call any endpoint. Retries retryable errors, honouring Retry-After. */
  async request<TResponse extends object = JsonObject>(
    endpoint: TwitterEndpoint,
    body: object = {},
    options: RequestOptions = {},
  ): Promise<TResponse> {
    const retries = options.maxRetries ?? this.maxRetries;
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.requestOnce<TResponse>(endpoint, body, options);
      } catch (err) {
        if (!(err instanceof FetchLayerError) || !err.retryable || attempt >= retries) throw err;
        const wait = err.retryAfterMs ?? Math.min(1000 * 2 ** attempt, 15_000);
        await sleep(wait, options.signal);
      }
    }
  }

  private async requestOnce<TResponse>(endpoint: TwitterEndpoint, body: object, options: RequestOptions): Promise<TResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    // Tell the API our own deadline so it answers before we give up.
    const payload = 'timeoutMs' in body ? body : { ...body, timeoutMs: Math.min(this.timeoutMs, 120_000) };
    try {
      const response = await this.fetchImpl(`${this.baseUrl}/${endpoint}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': this.userAgent,
        },
        body: JSON.stringify(payload),
        signal: mergeSignals(controller.signal, options.signal),
      });

      const contentType = response.headers.get('content-type') ?? '';
      const parsed: unknown = contentType.includes('application/json') ? await response.json() : await response.text();

      if (!response.ok) {
        const retryAfter = Number(response.headers.get('retry-after'));
        const message =
          (field(parsed, 'error') as string | undefined) ??
          (field(parsed, 'message') as string | undefined) ??
          `FetchLayer request failed with ${response.status} ${response.statusText}`;
        const retryableField = field(parsed, 'retryable');
        throw new FetchLayerError(typeof message === 'string' ? message : String(message), {
          status: response.status,
          statusText: response.statusText,
          body: parsed,
          code: field(parsed, 'code') as string | undefined,
          retryable: typeof retryableField === 'boolean' ? retryableField : response.status === 429,
          requestId: (field(parsed, 'requestId') as string | undefined) ?? response.headers.get('x-request-id') ?? undefined,
          retryAfterMs: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : undefined,
        });
      }

      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return { data: parsed } as unknown as TResponse;
      }
      return parsed as TResponse;
    } finally {
      clearTimeout(timer);
    }
  }

  // -------------------------------------------------------------------------
  // Endpoints
  // -------------------------------------------------------------------------

  /** Search X by keyword, hashtag, phrase or operators. product: 'Latest' for the newest posts first. */
  search<T extends object = SearchResponse>(params: SearchParams, options?: RequestOptions) {
    return this.request<T>('search', params, options);
  }

  getTweetDetail<T extends object = TweetDetailResponse>(params: TweetDetailParams, options?: RequestOptions) {
    return this.request<T>('tweet-detail', params, options);
  }

  getTweetReplies<T extends object = TweetRepliesResponse>(params: TweetRepliesParams, options?: RequestOptions) {
    return this.request<T>('tweet-replies', params, options);
  }

  getTweetQuotes<T extends object = TweetQuotesResponse>(params: TweetQuotesParams, options?: RequestOptions) {
    return this.request<T>('tweet-quotes', params, options);
  }

  getTweetThread<T extends object = TweetThreadResponse>(params: TweetThreadParams, options?: RequestOptions) {
    return this.request<T>('tweet-thread', params, options);
  }

  getVideoTranscript<T extends object = VideoTranscriptResponse>(params: VideoTranscriptParams, options?: RequestOptions) {
    return this.request<T>('video-transcript', params, options);
  }

  /** Returns { profile }. */
  getUserProfile<T extends object = UserProfileDetailsResponse>(params: UserProfileDetailsParams, options?: RequestOptions) {
    return this.request<T>('user-profile-details', params, options);
  }

  getAboutProfile<T extends object = AboutProfileResponse>(params: AboutProfileParams, options?: RequestOptions) {
    return this.request<T>('about-profile', params, options);
  }

  getUserTweets<T extends object = UserTweetsResponse>(params: UserTweetsParams, options?: RequestOptions) {
    return this.request<T>('user-tweets', params, options);
  }

  getUserReplies<T extends object = UserRepliesResponse>(params: UserRepliesParams, options?: RequestOptions) {
    return this.request<T>('user-replies', params, options);
  }

  getFollowers<T extends object = FollowersResponse>(params: FollowersParams, options?: RequestOptions) {
    return this.request<T>('followers', params, options);
  }

  getFollowing<T extends object = FollowingResponse>(params: FollowingParams, options?: RequestOptions) {
    return this.request<T>('following', params, options);
  }

  getVerifiedFollowers<T extends object = VerifiedFollowersResponse>(params: VerifiedFollowersParams, options?: RequestOptions) {
    return this.request<T>('verified-followers', params, options);
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  /**
   * Iterate pages of any list endpoint, following nextCursor.
   *
   * for await (const page of client.paginate('search', { query: 'ai', product: 'Latest' }, { maxPages: 3 })) { ... }
   */
  async *paginate<TResponse extends PagedResponse = PagedResponse>(
    endpoint: TwitterEndpoint,
    params: object & { cursor?: string },
    options: RequestOptions & { maxPages?: number } = {},
  ): AsyncGenerator<TResponse> {
    let cursor = params.cursor;
    for (let page = 0; page < (options.maxPages ?? Infinity); page++) {
      const res = await this.request<TResponse>(endpoint, cursor ? { ...params, cursor } : params, options);
      yield res;
      // A partial page (partialResults) always continues; otherwise stop on no cursor or hasMore === false.
      const partial = (res as { partial?: boolean }).partial === true;
      if (!res.nextCursor || (!partial && res.hasMore === false)) return;
      cursor = res.nextCursor;
    }
  }

  /** Iterate search results tweet by tweet across pages. */
  async *searchTweets(params: SearchParams, options: RequestOptions & { maxPages?: number } = {}): AsyncGenerator<Tweet> {
    for await (const page of this.paginate<SearchResponse>('search', params, options)) {
      for (const t of page.tweets ?? []) yield t;
    }
  }

  /**
   * Live search monitor: polls the Latest tab and yields each new tweet once (de-duplicated by id),
   * oldest first within a poll.
   *
   * for await (const tweet of client.watchSearch({ query: '"open source" lang:en' })) console.log(tweet.url)
   */
  async *watchSearch(options: WatchSearchOptions): AsyncGenerator<Tweet> {
    const { intervalSeconds = 15, emitInitial = false, memory = 5000, maxPolls = Infinity, signal, ...params } = options;
    const seen = new Set<string>();
    const remember = (id: string) => {
      seen.add(id);
      if (seen.size > memory) seen.delete(seen.values().next().value as string);
    };
    for (let poll = 0; poll < maxPolls; poll++) {
      if (poll > 0) await sleep(intervalSeconds * 1000, signal);
      const res = await this.search<SearchResponse>({ ...params, product: "Latest" }, { signal });
      const fresh = (res.tweets ?? []).filter((t) => t.id && !seen.has(t.id));
      fresh.forEach((t) => remember(t.id!));
      if (poll === 0 && !emitInitial) continue;
      for (const t of fresh.reverse()) yield t;
    }
  }
}

export function createTwitterClient(options: FetchLayerClientOptions = {}): FetchLayerTwitter {
  return new FetchLayerTwitter(options);
}

/** Parse X's createdAt ("Sat Dec 19 10:11:21 +0000 2026") into a Date. */
export function parseTweetDate(createdAt: string | null | undefined): Date | null {
  if (!createdAt) return null;
  const d = new Date(createdAt);
  return Number.isNaN(d.getTime()) ? null : d;
}
