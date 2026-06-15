import { HttpClient, KirkyError } from './client.js';
import type { TokenState } from './client.js';
import { AuthResource } from './auth.js';
import { SystemResource } from './resources/system.js';
import { UsersResource } from './resources/users.js';
import { PostsResource } from './resources/posts.js';
import { CommentsResource } from './resources/comments.js';
import { FeedResource } from './resources/feed.js';
import { NotificationsResource } from './resources/notifications.js';
import { SearchResource } from './resources/search.js';
import { ExploreResource } from './resources/explore.js';
import { ImagesResource } from './resources/images.js';

export { KirkyError } from './client.js';
export type { TokenState } from './client.js';
export * from './types.js';
export * from './auth.js';
export * from './resources/system.js';
export * from './resources/users.js';
export * from './resources/posts.js';
export * from './resources/comments.js';
export * from './resources/feed.js';
export * from './resources/notifications.js';
export * from './resources/search.js';
export * from './resources/explore.js';
export * from './resources/images.js';

const API_BASE_URL = 'https://api.kirky.app';
const AUTH_BASE_URL = 'https://auth.kirky.app';

export interface KirkyConfig {
  apiUrl?: string;
  authUrl?: string;
  onTokensUpdated?: (accessToken: string, refreshToken: string) => void;
}

export class KirkyClient {
  private readonly tokens: TokenState = { accessToken: null, refreshToken: null };

  readonly auth: AuthResource;
  readonly system: SystemResource;
  readonly users: UsersResource;
  readonly posts: PostsResource;
  readonly comments: CommentsResource;
  readonly feed: FeedResource;
  readonly notifications: NotificationsResource;
  readonly search: SearchResource;
  readonly explore: ExploreResource;
  readonly images: ImagesResource;

  constructor(config: KirkyConfig = {}) {
    const apiUrl = config.apiUrl ?? API_BASE_URL;
    const authUrl = config.authUrl ?? AUTH_BASE_URL;

    const refreshFn = async (): Promise<string> => {
      if (!this.tokens.refreshToken) {
        throw new KirkyError('No refresh token — please log in again', 401);
      }
      const res = await fetch(`${authUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.tokens.refreshToken }),
      });
      if (!res.ok) {
        throw new KirkyError('Session expired — please log in again', 401);
      }
      const { accessToken } = (await res.json()) as { accessToken: string };
      this.tokens.accessToken = accessToken;
      return accessToken;
    };

    const apiHttp = new HttpClient(apiUrl, this.tokens, refreshFn);
    const authHttp = new HttpClient(authUrl, this.tokens);

    this.auth = new AuthResource(authHttp, this.tokens, config.onTokensUpdated);
    this.system = new SystemResource(apiHttp);
    this.users = new UsersResource(apiHttp);
    this.posts = new PostsResource(apiHttp);
    this.comments = new CommentsResource(apiHttp);
    this.feed = new FeedResource(apiHttp);
    this.notifications = new NotificationsResource(apiHttp);
    this.search = new SearchResource(apiHttp);
    this.explore = new ExploreResource(apiHttp);
    this.images = new ImagesResource(apiHttp);
  }

  setTokens(accessToken: string, refreshToken: string): void {
    this.tokens.accessToken = accessToken;
    this.tokens.refreshToken = refreshToken;
  }

  clearTokens(): void {
    this.tokens.accessToken = null;
    this.tokens.refreshToken = null;
  }

  getAccessToken(): string | null {
    return this.tokens.accessToken;
  }
}
