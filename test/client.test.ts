import { describe, it, expect } from 'vitest';
import { FetchLayerTwitter, createTwitterClient, FetchLayerError, parseTweetDate } from '../src/index';

const API_KEY = process.env.FETCHLAYER_API_KEY;

function mockFetch(responses: Array<{ status?: number; body: unknown; headers?: Record<string, string> }>) {
  const calls: Array<{ url: string; body: any }> = [];
  const fn = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    const r = responses[Math.min(calls.length - 1, responses.length - 1)];
    return new Response(JSON.stringify(r.body), {
      status: r.status ?? 200,
      headers: { 'content-type': 'application/json', ...(r.headers ?? {}) },
    });
  }) as unknown as typeof fetch;
  return { fn, calls };
}

describe('FetchLayerTwitter', () => {
  it('throws if no API key is provided', () => {
    const saved = process.env.FETCHLAYER_API_KEY;
    delete process.env.FETCHLAYER_API_KEY;
    try {
      expect(() => new FetchLayerTwitter({ apiKey: '  ' })).toThrow(/API key is required/);
    } finally {
      if (saved) process.env.FETCHLAYER_API_KEY = saved;
    }
  });

  it('defaults to the api.fetchlayer.dev base URL and trims slashes', () => {
    expect(new FetchLayerTwitter({ apiKey: 'k' }).baseUrl).toBe('https://api.fetchlayer.dev/twitter');
    expect(new FetchLayerTwitter({ apiKey: 'k', baseUrl: 'https://x.example/twitter/' }).baseUrl).toBe('https://x.example/twitter');
    expect(createTwitterClient({ apiKey: 'k' })).toBeInstanceOf(FetchLayerTwitter);
  });

  it('posts params and returns typed tweets', async () => {
    const { fn, calls } = mockFetch([{ body: { tweets: [{ id: '1', counts: { likes: 3 } }], nextCursor: null } }]);
    const c = new FetchLayerTwitter({ apiKey: 'k', fetch: fn });
    const res = await c.search({ query: 'ai', product: 'Latest' });
    expect(calls[0].url).toBe('https://api.fetchlayer.dev/twitter/search');
    expect(calls[0].body.query).toBe('ai');
    expect(res.tweets?.[0].counts?.likes).toBe(3);
  });

  it('retries retryable errors and honours Retry-After', async () => {
    const { fn, calls } = mockFetch([
      { status: 503, body: { error: 'busy', code: 'search_unavailable', retryable: true }, headers: { 'retry-after': '0.01' } },
      { body: { tweets: [] } },
    ]);
    const res = await new FetchLayerTwitter({ apiKey: 'k', fetch: fn }).search({ query: 'a' });
    expect(calls.length).toBe(2);
    expect(res.tweets).toEqual([]);
  });

  it('throws FetchLayerError with code for non-retryable errors', async () => {
    const { fn } = mockFetch([{ status: 400, body: { error: 'bad', code: 'invalid_input', retryable: false, requestId: 'r1' } }]);
    const err = await new FetchLayerTwitter({ apiKey: 'k', fetch: fn }).search({ query: '' }).catch((e) => e);
    expect(err).toBeInstanceOf(FetchLayerError);
    expect(err.code).toBe('invalid_input');
    expect(err.retryable).toBe(false);
    expect(err.requestId).toBe('r1');
  });

  it('paginate follows nextCursor until it is null', async () => {
    const { fn, calls } = mockFetch([
      { body: { tweets: [{ id: '1' }], nextCursor: 'c1' } },
      { body: { tweets: [{ id: '2' }], nextCursor: null } },
    ]);
    const ids: string[] = [];
    for await (const t of new FetchLayerTwitter({ apiKey: 'k', fetch: fn }).searchTweets({ query: 'a' })) ids.push(t.id!);
    expect(ids).toEqual(['1', '2']);
    expect(calls[1].body.cursor).toBe('c1');
  });

  it('watchSearch yields only new tweets, oldest first', async () => {
    const { fn } = mockFetch([
      { body: { tweets: [{ id: '2' }, { id: '1' }] } },
      { body: { tweets: [{ id: '4' }, { id: '3' }, { id: '2' }] } },
      { body: { tweets: [{ id: '4' }, { id: '3' }] } },
    ]);
    const c = new FetchLayerTwitter({ apiKey: 'k', fetch: fn });
    const ids: string[] = [];
    for await (const t of c.watchSearch({ query: 'a', intervalSeconds: 0, maxPolls: 3 })) ids.push(t.id!);
    expect(ids).toEqual(['3', '4']);
  });

  it('parseTweetDate parses X dates', () => {
    expect(parseTweetDate('Sat Dec 19 10:11:21 +0000 2026')?.toISOString()).toBe('2026-12-19T10:11:21.000Z');
    expect(parseTweetDate(null)).toBeNull();
  });
});

(API_KEY ? describe : describe.skip)('FetchLayerTwitter live', () => {
  const client = () => new FetchLayerTwitter({ apiKey: API_KEY! });

  it('search returns tweets with counts and nextCursor', async () => {
    const res = await client().search({ query: 'news', product: 'Latest', count: 5 });
    expect(Array.isArray(res.tweets)).toBe(true);
    expect(res.tweets!.length).toBeGreaterThan(0);
    expect(typeof res.tweets![0].id).toBe('string');
    expect(res.tweets![0].counts).toBeTypeOf('object');
    expect('nextCursor' in res).toBe(true);
  }, 60_000);

  it('getUserProfile returns { profile }', async () => {
    const res = await client().getUserProfile({ handle: 'nasa' });
    expect(res.profile?.handle?.toLowerCase()).toBe('nasa');
    expect(typeof res.profile?.followersCount).toBe('number');
  }, 60_000);
});
