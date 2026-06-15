import type { HttpClient } from '../client.js';
import type { Post, PublicProfile, Hashtag } from '../types.js';

export interface SearchAllParams {
  q: string;
  types?: string;
  limit?: number;
}

export interface SearchAllResponse {
  query: string;
  users: PublicProfile[];
  posts: Post[];
  hashtags: Hashtag[];
}

export interface SearchUsersParams {
  q: string;
  limit?: number;
  offset?: number;
}

export interface SearchPostsParams {
  q: string;
  limit?: number;
  offset?: number;
}

export interface SearchHashtagsParams {
  q: string;
  limit?: number;
  offset?: number;
}

export class SearchResource {
  constructor(private readonly http: HttpClient) {}

  async all(params: SearchAllParams): Promise<SearchAllResponse> {
    return this.http.request<SearchAllResponse>('GET', '/search/all', { query: params });
  }

  async users(params: SearchUsersParams): Promise<{ profiles: PublicProfile[]; total: number }> {
    return this.http.request<{ profiles: PublicProfile[]; total: number }>('GET', '/search/users', {
      query: params,
    });
  }

  async posts(params: SearchPostsParams): Promise<{ posts: Post[]; total: number }> {
    return this.http.request<{ posts: Post[]; total: number }>('GET', '/search/posts', {
      query: params,
    });
  }

  async hashtags(params: SearchHashtagsParams): Promise<{ hashtags: Hashtag[]; total: number }> {
    return this.http.request<{ hashtags: Hashtag[]; total: number }>('GET', '/search/hashtags', {
      query: params,
    });
  }

  async hashtagPosts(
    tag: string,
    params: { limit?: number; offset?: number } = {}
  ): Promise<{ posts: Post[]; total: number }> {
    return this.http.request<{ posts: Post[]; total: number }>(
      'GET',
      `/search/hashtags/${tag}/posts`,
      { query: params }
    );
  }
}
