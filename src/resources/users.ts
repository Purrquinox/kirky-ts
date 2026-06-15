import type { HttpClient } from '../client.js';
import type {
  PrivateUser,
  PublicProfile,
  ProfileSummary,
  Post,
  UploadableFile,
  PaginationParams,
  PaginatedPosts,
} from '../types.js';

export interface UpdateProfileParams {
  username?: string;
  firstName?: string | null;
  lastName?: string | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  avatar?: string | null;
  avatarFile?: UploadableFile;
  bannerImage?: string | null;
  bannerImageFile?: UploadableFile;
  emailPublic?: boolean;
  pinnedPostId?: string | null;
}

export interface UpdateProfileResponse {
  profile: {
    username: string;
    firstName: string | null;
    lastName: string | null;
    bio: string | null;
    website: string | null;
    location: string | null;
    bannerImage: string | null;
    avatar: string | null;
    verified: boolean;
    emailPublic: boolean;
    updatedAt: string;
    followersCount: number;
    followingCount: number;
  };
}

export interface PaginatedProfiles {
  profiles: ProfileSummary[];
  total: number;
}

export type { PaginationParams, PaginatedPosts };

export class UsersResource {
  constructor(private readonly http: HttpClient) {}

  async me(): Promise<{ user: PrivateUser }> {
    return this.http.request<{ user: PrivateUser }>('GET', '/users/me');
  }

  async updateMe(params: UpdateProfileParams): Promise<UpdateProfileResponse> {
    return this.http.request<UpdateProfileResponse>('PATCH', '/users/me', { body: params });
  }

  async getProfile(username: string): Promise<{ profile: PublicProfile }> {
    return this.http.request<{ profile: PublicProfile }>('GET', `/users/${username}`);
  }

  async follow(username: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', `/users/${username}/follow`);
  }

  async unfollow(username: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/users/${username}/follow`);
  }

  async block(username: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', `/users/${username}/block`);
  }

  async unblock(username: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `/users/${username}/block`);
  }

  async blocks(params: PaginationParams = {}): Promise<PaginatedProfiles> {
    return this.http.request<PaginatedProfiles>('GET', '/users/blocks', { query: params });
  }

  async followers(username: string, params: PaginationParams = {}): Promise<PaginatedProfiles> {
    return this.http.request<PaginatedProfiles>('GET', `/users/${username}/followers`, {
      query: params,
    });
  }

  async following(username: string, params: PaginationParams = {}): Promise<PaginatedProfiles> {
    return this.http.request<PaginatedProfiles>('GET', `/users/${username}/following`, {
      query: params,
    });
  }

  async posts(username: string, params: PaginationParams = {}): Promise<PaginatedPosts> {
    return this.http.request<PaginatedPosts>('GET', `/users/${username}/posts`, { query: params });
  }
}
