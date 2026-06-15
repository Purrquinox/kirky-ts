import type { HttpClient } from '../client.js';
import type { FeedItem, Post } from '../types.js';

export type FeedParams = { limit?: number; offset?: number };

export interface FeedResponse {
  items: FeedItem[];
  hasMore: boolean;
}

export interface ForYouResponse {
  items: Post[];
  hasMore: boolean;
}

export class FeedResource {
  constructor(private readonly http: HttpClient) {}

  async following(params: FeedParams = {}): Promise<FeedResponse> {
    return this.http.request<FeedResponse>('GET', '/feed', { query: params });
  }

  async forYou(params: FeedParams = {}): Promise<ForYouResponse> {
    return this.http.request<ForYouResponse>('GET', '/feed/for-you', { query: params });
  }
}
