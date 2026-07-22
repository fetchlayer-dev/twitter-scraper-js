import { describe, it, expect } from 'vitest';
import { FetchLayerTwitter, createTwitterClient, FetchLayerError } from '../src/index';

const API_KEY = process.env.FETCHLAYER_API_KEY;

describe('FetchLayerTwitter', () => {
  it('throws if no API key is provided', () => {
    expect(() => new FetchLayerTwitter({ apiKey: '' })).toThrow('FetchLayer API key is required.');
  });

  it('throws if API key is only whitespace', () => {
    expect(() => new FetchLayerTwitter({ apiKey: '   ' })).toThrow('FetchLayer API key is required.');
  });

  it('creates a client with a valid API key', () => {
    const client = new FetchLayerTwitter({ apiKey: 'sk-test' });
    expect(client.apiKey).toBe('sk-test');
    expect(client.baseUrl).toBe('https://fetchlayer.dev/api/twitter');
  });

  it('accepts a custom base URL', () => {
    const client = new FetchLayerTwitter({ apiKey: 'sk-test', baseUrl: 'https://custom.example.com/api/twitter/' });
    expect(client.baseUrl).toBe('https://custom.example.com/api/twitter');
  });

  it('factory function creates a client', () => {
    const client = createTwitterClient({ apiKey: 'sk-test' });
    expect(client).toBeInstanceOf(FetchLayerTwitter);
  });
});

(API_KEY ? describe : describe.skip)('FetchLayerTwitter live', () => {
  it('search returns results for a simple query', async () => {
    const client = new FetchLayerTwitter({ apiKey: API_KEY! });
    const res = await client.search({ query: 'test', product: 'Top', count: 5 });
    expect(res).toBeDefined();
    expect(Array.isArray(res.results)).toBe(true);
  }, 15_000);

  it('getUserProfile returns profile data', async () => {
    const client = new FetchLayerTwitter({ apiKey: API_KEY! });
    const res = await client.getUserProfile({ handle: 'openai' });
    expect(res.handle).toBe('OpenAI');
    expect(typeof res.followersCount).toBe('number');
  }, 15_000);

  it('getTweetDetail returns tweet data', async () => {
    const client = new FetchLayerTwitter({ apiKey: API_KEY! });
    // Use a known stable tweet ID — OpenAI's announcement tweet
    const res = await client.getTweetDetail({ tweetId: '1902825708809674755' });
    expect(res.id).toBeDefined();
    expect(typeof res.text).toBe('string');
  }, 15_000);
});
