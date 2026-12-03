import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./api";

describe("apiRequest", () => {
  const originalFetch = globalThis.fetch;
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    const store = new Map<string, string>();
    store.set("af_token", "token-123");

    Object.defineProperty(globalThis, "localStorage", {
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
      },
      configurable: true,
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    Object.defineProperty(globalThis, "localStorage", {
      value: originalLocalStorage,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it("attaches Authorization header when auth=true and parses JSON response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, orders: [{ id: 1 }] }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await apiRequest<{ orders: Array<{ id: number }> }>("/orders", {
      auth: true,
    });

    expect(result.ok).toBe(true);
    expect(result.data?.orders).toEqual([{ id: 1 }]);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer token-123");
  });

  it("returns ok=false and server error message on HTTP error", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ ok: false, error: "Não autorizado." }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await apiRequest("/orders", { auth: true });

    expect(result.ok).toBe(false);
    expect(result.status).toBe(401);
    expect(result.error).toBe("Não autorizado.");
  });
});
