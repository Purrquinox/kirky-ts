import type { HttpClient } from '../client.js';
import type { KirkyNotification, NotificationType } from '../types.js';

export interface ListNotificationsParams {
  limit?: number;
  offset?: number;
}

export interface NotificationsResponse {
  notifications: KirkyNotification[];
  total: number;
}

export interface StreamNotification {
  id: string;
  type: NotificationType;
  createdAt: string;
  actor: string;
}

export interface RegisterPushParams {
  platform: 'WEB' | 'IOS';
  token: string;
  p256dh?: string;
  auth?: string;
}

export class NotificationsResource {
  constructor(private readonly http: HttpClient) {}

  async list(params: ListNotificationsParams = {}): Promise<NotificationsResponse> {
    return this.http.request<NotificationsResponse>('GET', '/notifications', { query: params });
  }

  async unreadCount(): Promise<{ count: number }> {
    return this.http.request<{ count: number }>('GET', '/notifications/unread-count');
  }

  async markAllRead(): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('PATCH', '/notifications/read-all');
  }

  async markRead(id: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('PATCH', `/notifications/${id}/read`);
  }

  stream(
    onNotification: (event: StreamNotification) => void,
    onError?: (err: Error) => void
  ): () => void {
    const controller = new AbortController();
    const token = this.http.bearerHeader();

    const headers: Record<string, string> = { Accept: 'text/event-stream' };
    if (token) headers['Authorization'] = token;

    const run = async () => {
      let res: Response;
      try {
        res = await fetch(`${this.http.baseUrl}/notifications/stream`, {
          headers,
          signal: controller.signal,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          onError?.(err instanceof Error ? err : new Error(String(err)));
        }
        return;
      }

      if (!res.ok || !res.body) {
        onError?.(new Error(`SSE stream failed with status ${res.status}`));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const chunks = buffer.split('\n\n');
          buffer = chunks.pop() ?? '';

          for (const chunk of chunks) {
            const lines = chunk.split('\n');
            let eventType = '';
            let dataLine = '';
            for (const line of lines) {
              if (line.startsWith('event:')) eventType = line.slice(6).trim();
              if (line.startsWith('data:')) dataLine = line.slice(5).trim();
            }
            if (eventType === 'notification' && dataLine) {
              try {
                onNotification(JSON.parse(dataLine) as StreamNotification);
              } catch {
              }
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          onError?.(err instanceof Error ? err : new Error(String(err)));
        }
      }
    };

    run();
    return () => controller.abort();
  }

  async vapidPublicKey(): Promise<{ publicKey: string }> {
    return this.http.request<{ publicKey: string }>('GET', '/notifications/vapid-public-key', {
      auth: false,
    });
  }

  async registerPush(params: RegisterPushParams): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('POST', '/notifications/push/register', {
      body: params,
    });
  }

  async unregisterPush(token: string): Promise<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', '/notifications/push/unregister', {
      body: { token },
    });
  }
}
