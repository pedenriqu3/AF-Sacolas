const rawBaseUrl =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_API_URL ||
  "http://localhost:3001/api";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem("af_token");
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { auth = false, headers, ...rest } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has("Content-Type") && rest.body) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...rest,
    headers: requestHeaders,
  });

  const data = (await response.json().catch(() => null)) as (T & { ok?: boolean; error?: string }) | null;

  return {
    ok: response.ok && Boolean(data?.ok ?? true),
    status: response.status,
    data,
    error: data?.error,
  };
}
