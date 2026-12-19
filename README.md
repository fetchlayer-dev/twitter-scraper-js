# FetchLayer Twitter/X SDK for JavaScript & TypeScript

> Twitter/X scraper & API client: tweets, profiles, followers and replies as JSON.

[![npm](https://img.shields.io/npm/v/@fetchlayer/twitter)](https://www.npmjs.com/package/@fetchlayer/twitter)
[![license](https://img.shields.io/npm/l/@fetchlayer/twitter)](https://github.com/fetchlayer-dev/twitter-scraper-js/blob/main/LICENSE)
[![types](https://img.shields.io/npm/types/@fetchlayer/twitter)](https://www.npmjs.com/package/@fetchlayer/twitter)
[![docs](https://img.shields.io/badge/docs-fetchlayer.dev-111)](https://fetchlayer.dev/documentation/twitter)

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

## Why use this instead of X's official API

| Problem | FetchLayer |
| --- | --- |
| Complex OAuth setup (4 keys to manage) | Single API key |
| Follower graph requires Pro tier ($5K/mo) | Followers, following, verified followers included |
| Maintaining scraping infra is a full-time job | `npm install` and done |
| You need tweets, profiles, AND followers | 10 methods, one SDK |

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
| `twitter.getUserProfile(params)` | Get user profile, bio, follower count |
| `twitter.getAboutProfile(params)` | Get extended profile metadata (category, business type) |
| `twitter.getUserTweets(params)` | Get recent tweets from a user |
| `twitter.getUserReplies(params)` | Get recent replies from a user |
| `twitter.getFollowers(params)` | Get accounts following a user |
| `twitter.getFollowing(params)` | Get accounts a user follows |
| `twitter.getVerifiedFollowers(params)` | Get verified accounts following a user |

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

console.log(`${profile.name} (@${profile.handle})`);
console.log(`Followers: ${profile.followersCount?.toLocaleString()}`);
console.log(`Bio: ${profile.description}`);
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
// Search with pagination
const page1 = await twitter.search({ query: "AI", product: "Latest", count: 50 });

if (page1.nextCursor) {
  const page2 = await twitter.search({
    query: "AI",
    product: "Latest",
    count: 50,
    cursor: page1.nextCursor,
  });
}

// Followers pagination works the same way
let cursor: string | undefined;
do {
  const page = await twitter.getFollowers({
    handle: "openai",
    count: 100,
    ...(cursor ? { cursor } : {}),
  });
  cursor = page.nextCursor ?? undefined;
  // Process page.profiles...
} while (cursor);
```

---

## TypeScript

Every method takes an optional response type, so you can type the fields you use:

```ts
type Search = { tweets: { id: string; text: string; author: { handle: string }; counts: { likes: number } }[]; nextCursor: string | null };

const data = await twitter.search<Search>({ query: "typescript" });
for (const tweet of data.tweets) console.log(tweet.author.handle, tweet.counts.likes);
```

The full response shape of every endpoint is in the [Twitter/X API reference](https://fetchlayer.dev/documentation/twitter).

---

## Using with AI agents and LLMs

Copy this into your agent's instructions or a coding assistant:

```ts
// npm i @fetchlayer/twitter   ·   export FETCHLAYER_API_KEY=...   (free key: https://fetchlayer.dev/signin)
import { FetchLayerTwitter } from "@fetchlayer/twitter";
const twitter = new FetchLayerTwitter({ apiKey: process.env.FETCHLAYER_API_KEY! });
const { tweets, nextCursor } = await twitter.search({ query: "your brand", product: "Latest", count: 20 });
for (const t of tweets ?? []) console.log(`@${t.author.handle}: ${t.text} (${t.counts.likes} likes)`);
```

Field names follow the [FetchLayer Twitter/X API reference](https://fetchlayer.dev/documentation/twitter). Paging: pass a response's `nextCursor` back as `cursor` with the same other parameters. Prefer no code? Connect FetchLayer's [MCP server](https://fetchlayer.dev/mcp) to Claude, Cursor or any MCP client and ask in plain English.

---

## Related SDKs

All official [FetchLayer](https://fetchlayer.dev/) SDKs live in the [fetchlayer-dev](https://github.com/fetchlayer-dev) organization:

- [@fetchlayer/reddit](https://github.com/fetchlayer-dev/reddit-scraper-js) — Reddit (`npm i @fetchlayer/reddit`)
- [@fetchlayer/youtube](https://github.com/fetchlayer-dev/youtube-scraper-js) — YouTube comments & transcripts (`npm i @fetchlayer/youtube`)
- [@fetchlayer/appstore](https://github.com/fetchlayer-dev/appstore-scraper-js) — App Store reviews (`npm i @fetchlayer/appstore`)

---

## API Reference

See the [FetchLayer Twitter/X API docs](https://fetchlayer.dev/documentation/twitter) for full endpoint reference, parameter details, and response schemas.

---

## License

MIT © 2026 HootCodes LTD
