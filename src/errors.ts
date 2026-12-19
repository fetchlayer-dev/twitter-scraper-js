export interface FetchLayerErrorOptions {
  status: number;
  statusText: string;
  body?: unknown;
  code?: string;
  retryable?: boolean;
  requestId?: string;
  retryAfterMs?: number;
}

/** Thrown for every non-2xx answer. Branch on `code` and `retryable`, not on the message. */
export class FetchLayerError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly body?: unknown;
  /** Stable error code, e.g. invalid_input, insufficient_credits, search_unavailable. */
  readonly code?: string;
  /** Whether asking again can succeed. */
  readonly retryable: boolean;
  /** X-Request-Id: quote it when reporting a problem. */
  readonly requestId?: string;
  /** From the Retry-After header, when present. */
  readonly retryAfterMs?: number;

  constructor(message: string, options: FetchLayerErrorOptions) {
    super(message);
    this.name = 'FetchLayerError';
    this.status = options.status;
    this.statusText = options.statusText;
    this.body = options.body;
    this.code = options.code;
    this.retryable = options.retryable ?? false;
    this.requestId = options.requestId;
    this.retryAfterMs = options.retryAfterMs;
  }
}
