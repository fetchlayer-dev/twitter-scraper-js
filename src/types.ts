export type TwitterEndpoint =
  | 'search'
  | 'tweet-detail'
  | 'tweet-replies'
  | 'user-profile-details'
  | 'about-profile'
  | 'user-tweets'
  | 'user-replies'
  | 'followers'
  | 'following'
  | 'verified-followers';

export type SearchProduct = 'Top' | 'Latest' | 'People' | 'Media' | 'Lists';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export interface FetchLayerClientOptions {
  apiKey: string;
  baseUrl?: string;
  fetch?: typeof globalThis.fetch;
  userAgent?: string;
  timeoutMs?: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
}

// ---------------------------------------------------------------------------
// Parameter types
// ---------------------------------------------------------------------------

export interface SearchParams {
  query: string;
  product?: SearchProduct;
  count?: number;
  cursor?: string;
}

export interface TweetDetailParams {
  tweetId: string;
  screenName?: string;
}

export interface TweetRepliesParams {
  tweetId: string;
  screenName?: string;
  cursor?: string;
  controllerData?: string;
}

export interface UserProfileParams {
  handle: string;
}

export interface AboutProfileParams {
  handle: string;
}

export interface UserTweetsParams {
  handle: string;
  count?: number;
  cursor?: string;
}

export interface UserRepliesParams {
  handle: string;
  count?: number;
  cursor?: string;
}

export interface FollowersParams {
  handle: string;
  count?: number;
  cursor?: string;
}

export interface FollowingParams {
  handle: string;
  count?: number;
  cursor?: string;
}

export interface VerifiedFollowersParams {
  handle: string;
  count?: number;
  cursor?: string;
}

// ---------------------------------------------------------------------------
// Response types (derived from live API responses)
// ---------------------------------------------------------------------------

/** Common metadata fields present on most responses */
export interface BaseResponse {
  blocked?: boolean;
  blockReason?: string;
  blockedBodyText?: string;
  pageTitle?: string;
  requestedUrl?: string;
  fetchUrl?: string;
  finalUrl?: string;
  responseStatus?: number;
  scrapedAt?: string;
  transport?: string;
  notes?: string;
}

export interface TwitterAuthor {
  handle?: string;
  displayName?: string;
  isVerified?: boolean;
  followersCount?: number;
}

export interface Tweet {
  id?: string;
  text?: string;
  author?: TwitterAuthor;
  createdAt?: string;
  likeCount?: number;
  retweetCount?: number;
  replyCount?: number;
  quoteCount?: number;
  viewCount?: number;
  url?: string;
  lang?: string;
  media?: JsonValue;
}

export interface SearchResponse extends BaseResponse {
  results?: Tweet[];
  cursor?: string;
}

export interface TweetDetailResponse extends BaseResponse {
  id?: string;
  text?: string;
  author?: TwitterAuthor;
  createdAt?: string;
  likeCount?: number;
  retweetCount?: number;
  replyCount?: number;
  quoteCount?: number;
  viewCount?: number;
  url?: string;
  lang?: string;
  media?: JsonValue;
}

export interface TweetRepliesResponse extends BaseResponse {
  replies?: Tweet[];
  cursor?: string;
}

export interface UserProfile {
  handle?: string;
  displayName?: string;
  description?: string;
  isVerified?: boolean;
  followersCount?: number;
  followingCount?: number;
  tweetsCount?: number;
  joinedAt?: string;
  location?: string;
  website?: string;
  avatarUrl?: string;
  bannerUrl?: string;
}

export interface AboutProfileResponse extends BaseResponse {
  handle?: string;
  category?: string;
  isBusiness?: boolean;
  isGovernment?: boolean;
  affiliates?: JsonValue;
}

export interface UserTweetsResponse extends BaseResponse {
  tweets?: Tweet[];
  cursor?: string;
}

export interface UserRepliesResponse extends BaseResponse {
  replies?: Tweet[];
  cursor?: string;
}

export interface AccountEntry {
  handle?: string;
  displayName?: string;
  isVerified?: boolean;
  followersCount?: number;
  description?: string;
}

export interface FollowersResponse extends BaseResponse {
  accounts?: AccountEntry[];
  cursor?: string;
}

export interface FollowingResponse extends BaseResponse {
  accounts?: AccountEntry[];
  cursor?: string;
}
