import type { HttpClient, TokenState } from './client.js';

export interface SignUpParams {
  email: string;
  password: string;
  username: string;
}

export interface AuthUser {
  id: string;
  email: string | null;
  username: string;
  firstName: string | null;
  lastName: string | null;
}

export interface SignUpResponse {
  message: string;
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  requiresEmailVerification: boolean;
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export interface AppleSignInParams {
  identityToken: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

export interface AppleSignInResponse extends LoginResponse {
  isNewUser: boolean;
}

export interface GitHubAuthorizeResponse {
  url: string;
  state: string;
}

export interface GitHubCallbackParams {
  code: string;
  state: string;
}

export interface GitHubCallbackResponse extends LoginResponse {
  isNewUser: boolean;
}

export interface RefreshResponse {
  accessToken: string;
}

export class AuthResource {
  constructor(
    private readonly http: HttpClient,
    private readonly tokens: TokenState,
    private readonly onTokensUpdated?: (accessToken: string, refreshToken: string) => void
  ) {}

  private applyTokens(accessToken: string, refreshToken: string): void {
    this.tokens.accessToken = accessToken;
    this.tokens.refreshToken = refreshToken;
    this.onTokensUpdated?.(accessToken, refreshToken);
  }

  async signUp(params: SignUpParams): Promise<SignUpResponse> {
    const res = await this.http.request<SignUpResponse>('POST', '/auth/signup', {
      body: params,
      auth: false,
    });
    this.applyTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async login(params: LoginParams): Promise<LoginResponse> {
    const res = await this.http.request<LoginResponse>('POST', '/auth/login', {
      body: params,
      auth: false,
    });
    this.applyTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async apple(params: AppleSignInParams): Promise<AppleSignInResponse> {
    const res = await this.http.request<AppleSignInResponse>('POST', '/auth/apple', {
      body: params,
      auth: false,
    });
    this.applyTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async githubAuthorize(): Promise<GitHubAuthorizeResponse> {
    return this.http.request<GitHubAuthorizeResponse>('GET', '/auth/github/authorize', {
      auth: false,
    });
  }

  async githubCallback(params: GitHubCallbackParams): Promise<GitHubCallbackResponse> {
    const res = await this.http.request<GitHubCallbackResponse>('POST', '/auth/github/callback', {
      body: params,
      auth: false,
    });
    this.applyTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async refresh(refreshToken?: string): Promise<RefreshResponse> {
    const token = refreshToken ?? this.tokens.refreshToken;
    if (!token) throw new Error('No refresh token available');
    const res = await this.http.request<RefreshResponse>('POST', '/auth/refresh', {
      body: { refreshToken: token },
      auth: false,
    });
    this.tokens.accessToken = res.accessToken;
    return res;
  }

  async logout(refreshToken?: string): Promise<{ message: string }> {
    const token = refreshToken ?? this.tokens.refreshToken;
    if (!token) throw new Error('No refresh token available');
    const res = await this.http.request<{ message: string }>('POST', '/auth/logout', {
      body: { refreshToken: token },
      auth: false,
    });
    this.tokens.accessToken = null;
    this.tokens.refreshToken = null;
    return res;
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', '/auth/forgot-password', {
      body: { email },
      auth: false,
    });
  }
}
