import type { HttpClient } from '../client.js';
import type { Comment, UploadableFile } from '../types.js';

export interface ListCommentsParams {
  limit?: number;
  offset?: number;
}

export interface CreateCommentParams {
  content: string;
  imageUrl?: string;
  imageFile?: UploadableFile;
  parentId?: string;
}

export interface UpdateCommentParams {
  content: string;
}

export class CommentsResource {
  constructor(private readonly http: HttpClient) {}

  async list(postId: string, params: ListCommentsParams = {}): Promise<{ comments: Comment[] }> {
    return this.http.request<{ comments: Comment[] }>('GET', `/posts/${postId}/comments`, {
      query: params,
    });
  }

  async create(postId: string, params: CreateCommentParams): Promise<{ comment: Comment }> {
    return this.http.request<{ comment: Comment }>('POST', `/posts/${postId}/comments`, {
      body: params,
    });
  }

  async update(id: string, params: UpdateCommentParams): Promise<{ comment: Comment }> {
    return this.http.request<{ comment: Comment }>('PATCH', `/comments/${id}`, { body: params });
  }

  async delete(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/comments/${id}`);
  }

  async like(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', `/comments/${id}/like`);
  }

  async unlike(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/comments/${id}/like`);
  }
}
