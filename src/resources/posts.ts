import type { HttpClient } from '../client.js';
import type { Post, UploadableFile, PaginationParams, PaginatedPosts } from '../types.js';

export type { PaginationParams, PaginatedPosts };

export interface CreatePostParams {
  content: string;
  title?: string;
  imageUrl?: string;
  imageFile?: UploadableFile;
  published?: boolean;
  quoteOfId?: string;
}

export interface UpdatePostParams {
  content?: string;
  title?: string | null;
  imageUrl?: string | null;
  imageFile?: UploadableFile;
  published?: boolean;
}

export class PostsResource {
  constructor(private readonly http: HttpClient) {}

  async list(params: PaginationParams = {}): Promise<PaginatedPosts> {
    return this.http.request<PaginatedPosts>('GET', '/posts', { query: params });
  }

  async mine(params: PaginationParams = {}): Promise<PaginatedPosts> {
    return this.http.request<PaginatedPosts>('GET', '/posts/mine', { query: params });
  }

  async bookmarks(params: PaginationParams = {}): Promise<PaginatedPosts> {
    return this.http.request<PaginatedPosts>('GET', '/posts/bookmarks', { query: params });
  }

  async get(id: string): Promise<{ post: Post }> {
    return this.http.request<{ post: Post }>('GET', `/posts/${id}`);
  }

  async create(params: CreatePostParams): Promise<{ post: Post }> {
    return this.http.request<{ post: Post }>('POST', '/posts', { body: params });
  }

  async update(id: string, params: UpdatePostParams): Promise<{ post: Post }> {
    return this.http.request<{ post: Post }>('PATCH', `/posts/${id}`, { body: params });
  }

  async delete(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/posts/${id}`);
  }

  async like(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', `/posts/${id}/like`);
  }

  async unlike(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/posts/${id}/like`);
  }

  async repost(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', `/posts/${id}/repost`);
  }

  async removeRepost(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/posts/${id}/repost`);
  }

  async bookmark(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', `/posts/${id}/bookmark`);
  }

  async removeBookmark(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/posts/${id}/bookmark`);
  }
}
