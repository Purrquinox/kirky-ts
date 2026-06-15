import type { HttpClient } from '../client.js';
import type { Post, Hashtag, KirkyEvent } from '../types.js';

export type TrendingWindow = '24h' | '7d' | '30d';

export interface ExploreOverviewParams {
  window?: TrendingWindow;
}

export interface ExploreOverviewResponse {
  trendingHashtags: Hashtag[];
  events: KirkyEvent[];
  trendingPosts: Post[];
}

export interface TrendingHashtagsParams {
  window?: TrendingWindow;
  limit?: number;
  offset?: number;
}

export interface TrendingPostsParams {
  window?: TrendingWindow;
  limit?: number;
}

export interface GetEventsParams {
  featured?: boolean;
  upcoming?: boolean;
  limit?: number;
  offset?: number;
}

export interface CreateEventParams {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  featured?: boolean;
  hashtag?: string | null;
  startsAt: string;
  endsAt?: string | null;
}

export class ExploreResource {
  constructor(private readonly http: HttpClient) {}

  async overview(params: ExploreOverviewParams = {}): Promise<ExploreOverviewResponse> {
    return this.http.request<ExploreOverviewResponse>('GET', '/explore', { query: params });
  }

  async trendingHashtags(
    params: TrendingHashtagsParams = {}
  ): Promise<{ hashtags: Hashtag[]; total: number }> {
    return this.http.request<{ hashtags: Hashtag[]; total: number }>(
      'GET',
      '/explore/trending-hashtags',
      { query: params }
    );
  }

  async trendingPosts(params: TrendingPostsParams = {}): Promise<{ posts: Post[] }> {
    return this.http.request<{ posts: Post[] }>('GET', '/explore/trending-posts', {
      query: params,
    });
  }

  async events(params: GetEventsParams = {}): Promise<{ events: KirkyEvent[]; total: number }> {
    return this.http.request<{ events: KirkyEvent[]; total: number }>('GET', '/explore/events', {
      query: params,
    });
  }

  async createEvent(params: CreateEventParams): Promise<KirkyEvent> {
    return this.http.request<KirkyEvent>('POST', '/explore/events', { body: params });
  }

  async featureEvent(id: string, featured: boolean): Promise<KirkyEvent> {
    return this.http.request<KirkyEvent>('PATCH', `/explore/events/${id}/featured`, {
      body: { featured },
    });
  }
}
