export * from './generated';
import type { Tweet, TwitterUser } from './generated';

export type SearchProduct = 'Top' | 'Latest' | 'People' | 'Media' | 'Lists';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export interface FetchLayerClientOptions {
  /** Your FetchLayer API key (https://fetchlayer.dev/signin). Defaults to process.env.FETCHLAYER_API_KEY. */
  apiKey?: string;
  /** Default: https://api.fetchlayer.dev/twitter */
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
  userAgent?: string;
  /** Client-side timeout per HTTP request, in ms. Default 60 000. */
  timeoutMs?: number;
  /** Retries for retryable errors (e.g. 503 with retryable: true, 429). Default 3. */
  maxRetries?: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
  /** Override the client's maxRetries for this call. */
  maxRetries?: number;
}

/** Any list response: has nextCursor / hasMore. */
export interface PagedResponse {
  nextCursor?: string | null;
  hasMore?: boolean;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Back-compat aliases for 0.1.x type names (deprecated).
// ---------------------------------------------------------------------------
/** @deprecated use TwitterUser */
export type TwitterAuthor = TwitterUser;
/** @deprecated use TwitterUser */
export type UserProfile = TwitterUser;
/** @deprecated use TwitterUser */
export type AccountEntry = TwitterUser;
/** @deprecated responses no longer share a base type */
export type BaseResponse = Record<string, unknown>;
export type { Tweet };
