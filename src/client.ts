import { FetchLayerError } from './errors';
import type {
  AboutProfileParams,
  AboutProfileResponse,
  AccountEntry,
  FetchLayerClientOptions,
  FollowersParams,
  FollowersResponse,
  FollowingParams,
  FollowingResponse,
  JsonObject,
  RequestOptions,
  SearchParams,
  SearchResponse,
  TweetDetailParams,
  TweetDetailResponse,
  TweetRepliesParams,
  TweetRepliesResponse,
  TwitterEndpoint,
  Tweet,
  UserProfile,
  UserProfileParams,
  UserRepliesParams,
  UserRepliesResponse,
  UserTweetsParams,
  UserTweetsResponse,
  VerifiedFollowersParams,
} from './types';

const DEFAULT_BASE_URL = 'https://fetchlayer.dev/api/twitter';
const DEFAULT_TIMEOUT_MS = 30_000;

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function ensureFetch(fetchImpl?: typeof globalThis.fetch): typeof globalThis.fetch {
  const resolved = fetchImpl ?? globalThis.fetch;
  if (!resolved) {
    throw new Error('FetchLayer Twitter SDK requires a global fetch implementation or a custom fetch option.');
  }

  return resolved;
}

function mergeSignals(primary: AbortSignal, secondary?: AbortSignal): AbortSignal {
  if (!secondary) {
    return primary;
  }

  if (secondary.aborted) {
    return secondary;
  }

  const controller = new AbortController();

  const abort = () => controller.abort();
  primary.addEventListener('abort', abort, { once: true });
  secondary.addEventListener('abort', abort, { once: true });

  return controller.signal;
}

function buildMessage(status: number, statusText: string, body: unknown): string {
  if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
    return body.error;
  }

  if (body && typeof body === 'object' && 'message' in body && typeof body.message === 'string') {
    return body.message;
  }

  return `FetchLayer request failed with ${status} ${statusText}`;
}

export class FetchLayerTwitter {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly userAgent: string;
  readonly timeoutMs: number;

  private readonly fetchImpl: typeof globalThis.fetch;

  constructor(options: FetchLayerClientOptions) {
    if (!options.apiKey?.trim()) {
      throw new Error('FetchLayer API key is required.');
    }

    this.apiKey = options.apiKey.trim();
    this.baseUrl = normalizeBaseUrl(options.baseUrl ?? DEFAULT_BASE_URL);
    this.fetchImpl = ensureFetch(options.fetch);
    this.userAgent = options.userAgent ?? '@fetchlayer/twitter';
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  async request<TResponse extends object = JsonObject>(
    endpoint: TwitterEndpoint,
    body: object = {},
    options: RequestOptions = {},
  ): Promise<TResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(`${this.baseUrl}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': this.userAgent,
        },
        body: JSON.stringify(body),
        signal: mergeSignals(controller.signal, options.signal),
      });

      const contentType = response.headers.get('content-type') ?? '';
      const parsedBody = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        throw new FetchLayerError(buildMessage(response.status, response.statusText, parsedBody), {
          status: response.status,
          statusText: response.statusText,
          body: parsedBody,
        });
      }

      if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
        return { data: parsedBody } as unknown as TResponse;
      }

      return parsedBody as TResponse;
    } finally {
      clearTimeout(timer);
    }
  }

  search<TResponse extends object = SearchResponse>(params: SearchParams, options?: RequestOptions) {
    return this.request<TResponse>('search', params, options);
  }

  getTweetDetail<TResponse extends object = TweetDetailResponse>(params: TweetDetailParams, options?: RequestOptions) {
    return this.request<TResponse>('tweet-detail', params, options);
  }

  getTweetReplies<TResponse extends object = TweetRepliesResponse>(params: TweetRepliesParams, options?: RequestOptions) {
    return this.request<TResponse>('tweet-replies', params, options);
  }

  getUserProfile<TResponse extends object = UserProfile>(params: UserProfileParams, options?: RequestOptions) {
    return this.request<TResponse>('user-profile-details', params, options);
  }

  getAboutProfile<TResponse extends object = AboutProfileResponse>(params: AboutProfileParams, options?: RequestOptions) {
    return this.request<TResponse>('about-profile', params, options);
  }

  getUserTweets<TResponse extends object = UserTweetsResponse>(params: UserTweetsParams, options?: RequestOptions) {
    return this.request<TResponse>('user-tweets', params, options);
  }

  getUserReplies<TResponse extends object = UserRepliesResponse>(params: UserRepliesParams, options?: RequestOptions) {
    return this.request<TResponse>('user-replies', params, options);
  }

  getFollowers<TResponse extends object = FollowersResponse>(params: FollowersParams, options?: RequestOptions) {
    return this.request<TResponse>('followers', params, options);
  }

  getFollowing<TResponse extends object = FollowingResponse>(params: FollowingParams, options?: RequestOptions) {
    return this.request<TResponse>('following', params, options);
  }

  getVerifiedFollowers<TResponse extends object = FollowersResponse>(params: VerifiedFollowersParams, options?: RequestOptions) {
    return this.request<TResponse>('verified-followers', params, options);
  }
}

export function createTwitterClient(options: FetchLayerClientOptions): FetchLayerTwitter {
  return new FetchLayerTwitter(options);
}
