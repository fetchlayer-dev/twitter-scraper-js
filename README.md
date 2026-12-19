# FetchLayer Twitter/X SDK for JavaScript & TypeScript

<p align="center">
<a href="https://fetchlayer.dev/twitter-scraper">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/fetchlayer-dev/twitter-scraper-js/main/assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/fetchlayer-dev/twitter-scraper-js/main/assets/banner-light.svg">
  <img alt="FetchLayer for X: official X (Twitter) SDK for JavaScript and TypeScript" src="https://raw.githubusercontent.com/fetchlayer-dev/twitter-scraper-js/main/assets/banner.png" width="100%">
</picture>
</a>
</p>

<p align="center">
<a href="https://fetchlayer.dev/"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/requests.svg?theme=light"><img alt="FetchLayer Requests today (live)" src="https://fetchlayer.dev/api/badge/tile/requests.svg?theme=dark" width="200"></picture></a>&nbsp;
<a href="https://status.fetchlayer.dev/"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/uptime.svg?theme=light"><img alt="FetchLayer Uptime, 30 days (live)" src="https://fetchlayer.dev/api/badge/tile/uptime.svg?theme=dark" width="200"></picture></a>&nbsp;
<a href="https://fetchlayer.dev/mcp"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/mcp-tools.svg?theme=light"><img alt="FetchLayer MCP tools (live)" src="https://fetchlayer.dev/api/badge/tile/mcp-tools.svg?theme=dark" width="200"></picture></a>&nbsp;
<a href="https://fetchlayer.dev/documentation"><picture><source media="(prefers-color-scheme: light)" srcset="https://fetchlayer.dev/api/badge/tile/platforms.svg?theme=light"><img alt="FetchLayer Platforms (live)" src="https://fetchlayer.dev/api/badge/tile/platforms.svg?theme=dark" width="200"></picture></a>
</p>

<p align="center">
<a href="https://www.npmjs.com/package/@fetchlayer/twitter"><img alt="npm" src="https://img.shields.io/npm/v/@fetchlayer/twitter"></a>&nbsp;
<a href="https://github.com/fetchlayer-dev/twitter-scraper-js/blob/main/LICENSE"><img alt="license" src="https://img.shields.io/npm/l/@fetchlayer/twitter"></a>&nbsp;
<a href="https://fetchlayer.dev/documentation/twitter"><img alt="docs" src="https://img.shields.io/badge/docs-fetchlayer.dev-111"></a>&nbsp;
<a href="https://www.npmjs.com/package/@fetchlayer/twitter"><img alt="types" src="https://img.shields.io/npm/types/@fetchlayer/twitter"></a>
</p>

> Twitter/X scraper & API client: tweets, profiles, followers and replies as JSON.

The official JavaScript & TypeScript SDK for the [FetchLayer](https://fetchlayer.dev/) Twitter/X API. FetchLayer is the public-data API for 41 platforms — Reddit, X/Twitter, TikTok, Instagram, YouTube, app-store and Google reviews, ad libraries, storefronts and search — over REST or as an [MCP server](https://fetchlayer.dev/mcp) for AI agents.

Search tweets. Get profiles. Pull followers and following lists. Fetch replies. All as clean JSON from a single API — no X developer account.

> **Open-source SDK, hosted API.** This package is MIT-licensed. The API requires a free [FetchLayer API key](https://fetchlayer.dev/signin) — 30 free requests, no card, no contract. Pay only for what you use.

---

## Install

```bash
npm install @fetchlayer/twitter
```

```bash
pnpm add @fetchlayer/twitter
```

```bash
yarn add @fetchlayer/twitter
```

## Get your API key

1. Go to [fetchlayer.dev](https://fetchlayer.dev/signin)
2. Sign in with your email
3. Copy your API key from the dashboard

That's it. No credit card. No trial expiration. You get free requests to start, then pay-as-you-go when you need more.

## Quick start

**Use it from your AI agent (no code):**

```bash
npx fetchlayer x
```

This finds Claude Code, Codex, Cursor, VS Code, Antigravity, OpenCode and Hermes on your machine, signs you up free and adds the FetchLayer MCP server to each one. Then ask your agent for X / Twitter data in plain words.

**Use it from code:**

```ts
import { FetchLayerTwitter } from "@fetchlayer/twitter";

const twitter = new FetchLayerTwitter({
  apiKey: process.env.FETCHLAYER_API_KEY!,
});

// Search Twitter/X for tweets about any topic
const results = await twitter.search({
  query: "best CRM tools",
  product: "Top",
  count: 10,
});

console.log(results);
```

**That's 4 lines to get structured Twitter/X data.** No OAuth app, no X developer account.

---

## What you get

- **One API key**, no OAuth app and no X developer account.
- **Typed responses**: every field of every endpoint is in the TypeScript types, generated from the [API reference](https://fetchlayer.dev/documentation/twitter).
- **Search, posts, threads, quotes, replies, video transcripts, profiles, followers and following**: 13 methods in one SDK.
- **Built-in paging, retries and a live search monitor** (`paginate`, `searchTweets`, `watchSearch`).
- Pay per request; top-up credits never expire. See [pricing](https://fetchlayer.dev/pricing).

Need real-time tweet search? See **[twitter-search-api](https://github.com/fetchlayer-dev/twitter-search-api)**: a live search monitor, keyword alerts, an operator cookbook, CSV export and measured freshness numbers.

---

## All methods

```ts
const twitter = new FetchLayerTwitter({ apiKey });
```

| Method | What it does |
| --- | --- |
| `twitter.search(params)` | Search tweets by keyword (Top, Latest, People, Media, Lists) |
| `twitter.getTweetDetail(params)` | Get a specific tweet by ID |
| `twitter.getTweetReplies(params)` | Fetch replies to a tweet |
| `twitter.getTweetQuotes(params)` | Get the posts that quote a post |
| `twitter.getTweetThread(params)` | Get a whole thread from any post in it |
| `twitter.getVideoTranscript(params)` | Get a post's video transcript |
| `twitter.getUserProfile(params)` | Get user profile, bio, follower count |
| `twitter.getAboutProfile(params)` | Get extended profile metadata (category, business type) |
| `twitter.getUserTweets(params)` | Get recent tweets from a user |
| `twitter.getUserReplies(params)` | Get recent replies from a user |
| `twitter.getFollowers(params)` | Get accounts following a user |
| `twitter.getFollowing(params)` | Get accounts a user follows |
| `twitter.getVerifiedFollowers(params)` | Get verified accounts following a user |
| `twitter.paginate(endpoint, params)` | Async-iterate pages of any list, following `nextCursor` |
| `twitter.searchTweets(params)` | Async-iterate search results tweet by tweet |
| `twitter.watchSearch(params)` | Live monitor: poll Latest and yield each new tweet once |

---

## Examples

### Search tweets

```ts
const results = await twitter.search({
  query: "react server components",
  product: "Latest",
  count: 25,
});

for (const tweet of results.tweets ?? []) {
  console.log(`@${tweet.author?.handle}: ${tweet.text?.slice(0, 100)}`);
  console.log(`  ${tweet.counts?.likes} likes · ${tweet.counts?.reposts} reposts`);
}
```

### Get a user profile

```ts
const { profile } = await twitter.getUserProfile({ handle: "openai" });

console.log(`${profile?.name} (@${profile?.handle})`);
console.log(`Followers: ${profile?.followersCount?.toLocaleString()}`);
console.log(`Bio: ${profile?.description}`);
```

### Get followers

```ts
const followers = await twitter.getFollowers({
  handle: "openai",
  count: 50,
});

for (const account of followers.profiles ?? []) {
  console.log(`@${account.handle} — ${account.followersCount?.toLocaleString()} followers`);
}
```

### Get verified followers

```ts
const verified = await twitter.getVerifiedFollowers({
  handle: "levelsio",
  count: 100,
});

console.log(`${verified.profiles?.length ?? 0} verified followers`);
```

### Paginate through results

```ts
// Pass a response's nextCursor back as cursor, with the same other parameters
const page1 = await twitter.search({ query: "AI", product: "Latest", count: 50 });
if (page1.nextCursor) {
  const page2 = await twitter.search({ query: "AI", product: "Latest", count: 50, cursor: page1.nextCursor });
}

// Or let the SDK follow the cursors for you
for await (const page of twitter.paginate("followers", { handle: "openai", count: 100 }, { maxPages: 5 })) {
  console.log(page.profiles);
}
```

### Watch a search live

```ts
// Polls the Latest tab every 15 s and yields each new tweet once (de-duplicated by id)
for await (const tweet of twitter.watchSearch({ query: "typescript -filter:retweets", intervalSeconds: 15 })) {
  console.log(tweet.createdAt, tweet.url, tweet.text);
}
```

### Errors and retries

Retryable errors (`retryable: true` in the body, for example a 503 with a `Retry-After` header) are retried for you, up to `maxRetries` (default 3). Anything else throws a `FetchLayerError` with `status`, `code`, `retryable` and `requestId`:

```ts
import { FetchLayerError } from "@fetchlayer/twitter";

try {
  await twitter.search({ query: "" });
} catch (err) {
  if (err instanceof FetchLayerError) console.error(err.status, err.code, err.requestId);
}
```

---

## TypeScript

Every request and response is typed, generated from the live [OpenAPI spec](https://fetchlayer.dev/documentation/twitter/openapi.json) (`Tweet`, `TwitterUser`, `SearchParams`, `SearchResponse`, …). Optional fields are typed `T | null`, so use `?.`:

```ts
import type { Tweet } from "@fetchlayer/twitter";

const { tweets = [] } = await twitter.search({ query: "typescript", product: "Latest" });
const top: Tweet | undefined = tweets.sort((a, b) => (b.counts?.likes ?? 0) - (a.counts?.likes ?? 0))[0];
console.log(top?.author?.handle, top?.counts?.likes);
```

Each method also takes an optional response type parameter if you want your own shape: `twitter.search<MyShape>(…)`.

---

## Using with AI agents and LLMs

Copy this into your agent's instructions or a coding assistant:

```ts
// npm i @fetchlayer/twitter   ·   export FETCHLAYER_API_KEY=...   (free key: https://fetchlayer.dev/signin)
import { FetchLayerTwitter } from "@fetchlayer/twitter";
const twitter = new FetchLayerTwitter(); // reads FETCHLAYER_API_KEY
const { tweets, nextCursor } = await twitter.search({ query: "your brand", product: "Latest", count: 20 });
for (const t of tweets ?? []) console.log(`@${t.author?.handle}: ${t.text} (${t.counts?.likes} likes)`);
```

Field names follow the [FetchLayer Twitter/X API reference](https://fetchlayer.dev/documentation/twitter). Paging: pass a response's `nextCursor` back as `cursor` with the same other parameters. Prefer no code? Connect FetchLayer's [MCP server](https://fetchlayer.dev/mcp) to Claude, Cursor or any MCP client and ask in plain English.

[AGENTS.md](AGENTS.md) tells coding agents (Claude Code, Codex, Cursor, Copilot) how to use this SDK correctly: paging, errors and costs. [llms.txt](llms.txt) is a compact summary for LLM context.

---

## Related SDKs

All official [FetchLayer](https://fetchlayer.dev/) SDKs live in the [fetchlayer-dev](https://github.com/fetchlayer-dev) organization:

- [@fetchlayer/sdk](https://github.com/fetchlayer-dev/fetchlayer-js) — every platform in one typed JavaScript & TypeScript client (`npm i @fetchlayer/sdk`)
- [fetchlayer-go](https://github.com/fetchlayer-dev/fetchlayer-go) — the Go SDK, every platform (`go get github.com/fetchlayer-dev/fetchlayer-go`)
- [fetchlayer-rust](https://github.com/fetchlayer-dev/fetchlayer-rust) — the Rust SDK, every platform, async and blocking (`cargo add fetchlayer`)
- [fetchlayer-python](https://github.com/fetchlayer-dev/fetchlayer-python) — the Python SDK, every platform, sync and async (`pip install fetchlayer`)
- [twitter-search-api](https://github.com/fetchlayer-dev/twitter-search-api): real-time X (Twitter) search recipes, a live monitor, alerts and an operator cookbook
- [@fetchlayer/reddit](https://github.com/fetchlayer-dev/reddit-scraper-js) — Reddit (`npm i @fetchlayer/reddit`)
- [@fetchlayer/tiktok](https://github.com/fetchlayer-dev/tiktok-scraper-js) — TikTok videos, profiles, comments, hashtags and transcripts (`npm i @fetchlayer/tiktok`)
- [@fetchlayer/youtube](https://github.com/fetchlayer-dev/youtube-scraper-js) — YouTube comments & transcripts (`npm i @fetchlayer/youtube`)
- [@fetchlayer/appstore](https://github.com/fetchlayer-dev/appstore-scraper-js) — App Store reviews (`npm i @fetchlayer/appstore`)

---

## API Reference

See the [FetchLayer Twitter/X API docs](https://fetchlayer.dev/documentation/twitter) for full endpoint reference, parameter details, and response schemas.

---

## License

MIT © 2026 HootCodes LTD
