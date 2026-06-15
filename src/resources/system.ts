import type { HttpClient } from '../client.js';

export class SystemResource {
  constructor(private readonly http: HttpClient) {}

  async root(): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('GET', '/', { auth: false });
  }

  async health(): Promise<{ status: string }> {
    return this.http.request<{ status: string }>('GET', '/health', { auth: false });
  }
}
