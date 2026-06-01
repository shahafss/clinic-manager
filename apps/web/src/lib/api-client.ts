// Relative, same-origin base. Browser calls hit the web origin and are proxied
// to the API by the Next.js rewrite (see next.config.mjs / docs/adr/0001), which
// keeps auth cookies first-party. Dashboard fetching is client-only per CLAUDE.md.
const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body, `API ${res.status}: ${path}`);
  }

  // A successful response may legitimately carry no body (204, or a 200 from
  // an endpoint that returns void) — parse JSON only when a body is present.
  const text = await res.text();
  return (text.length > 0 ? JSON.parse(text) : undefined) as T;
}

export function apiFetchAuthed<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  return apiFetch<T>(path, {
    ...options,
    headers: {
      ...(options.headers ?? {}),
      Authorization: `Bearer ${token}`,
    },
  });
}
