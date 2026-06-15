export class KirkyError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'KirkyError';
  }
}

export interface TokenState {
  accessToken: string | null;
  refreshToken: string | null;
}

export type RequestBody = Record<string, any>;

function isUploadable(v: unknown): v is Blob {
  return (typeof Blob !== 'undefined' && v instanceof Blob) ||
         (typeof File !== 'undefined' && v instanceof File);
}

function hasFile(body: RequestBody): boolean {
  return Object.values(body).some(isUploadable);
}

function buildFormData(body: RequestBody): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(body)) {
    if (value === null || value === undefined) continue;
    if (isUploadable(value)) {
      form.append(key, value as Blob);
    } else if (typeof value === 'object') {
      form.append(key, JSON.stringify(value));
    } else {
      form.append(key, String(value));
    }
  }
  return form;
}

export class HttpClient {
  private pendingRefresh: Promise<string> | null = null;

  constructor(
    public readonly baseUrl: string,
    private readonly tokens: TokenState,
    private readonly refreshFn?: () => Promise<string>
  ) {}

  async request<T>(
    method: string,
    path: string,
    options: {
      body?: RequestBody;
      query?: Record<string, any>;
      auth?: boolean;
    } = {}
  ): Promise<T> {
    const { body, query, auth = true } = options;

    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
      }
    }

    const execute = async (token: string | null): Promise<Response> => {
      const headers: Record<string, string> = {};
      if (auth && token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      let fetchBody: BodyInit | undefined;
      if (body !== undefined) {
        if (hasFile(body)) {
          fetchBody = buildFormData(body);
        } else {
          headers['Content-Type'] = 'application/json';
          const cleaned = Object.fromEntries(
            Object.entries(body).filter(([, v]) => v !== undefined)
          );
          fetchBody = JSON.stringify(cleaned);
        }
      }

      return fetch(url.toString(), { method, headers, body: fetchBody });
    };

    let res = await execute(this.tokens.accessToken);

    if (res.status === 401 && auth && this.refreshFn && this.tokens.refreshToken) {
      if (!this.pendingRefresh) {
        this.pendingRefresh = this.refreshFn().finally(() => {
          this.pendingRefresh = null;
        });
      }
      try {
        const newToken = await this.pendingRefresh;
        res = await execute(newToken);
      } catch {
        throw new KirkyError('Session expired — please log in again', 401);
      }
    }

    if (!res.ok) {
      let errorMsg = res.statusText;
      try {
        const errorBody = (await res.json()) as { error?: string };
        if (errorBody.error) errorMsg = errorBody.error;
      } catch {
      }
      throw new KirkyError(errorMsg, res.status);
    }

    return res.json() as Promise<T>;
  }

  bearerHeader(): string | null {
    return this.tokens.accessToken ? `Bearer ${this.tokens.accessToken}` : null;
  }
}
