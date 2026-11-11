import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch, API_TIMEOUT_MS } from "./apiFetch";

describe("bounded API recovery", () => {
  const fetchMock = vi.fn<typeof fetch>();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it.each([
    "/buyer/marketplace",
    "/merchants/stories",
    "/merchants/vendor/content",
  ])("loads public %s without credentials", async (path) => {
    fetchMock.mockResolvedValue(
      Response.json({ products: [], vendors: [], items: [] }),
    );
    expect((await apiFetch(`https://api.example.com${path}`)).ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(
      new Headers(fetchMock.mock.calls[0][1]?.headers).has("authorization"),
    ).toBe(false);
  });
  it("recovers once from a transient HTTP failure", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(Response.json({ items: [] }));
    const promise = apiFetch("https://api.example.com/merchants/stories");
    await vi.runAllTimersAsync();
    expect((await promise).ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it("bounds network retries and reports a connection failure", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const result = expect(
      apiFetch("https://api.example.com/buyer/marketplace"),
    ).rejects.toMatchObject({ status: "FETCH_ERROR" });
    await vi.runAllTimersAsync();
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it.each([400, 401, 403, 404, 429, 500])(
    "preserves HTTP %s without retry",
    async (status) => {
      fetchMock.mockResolvedValue(new Response("", { status }));
      expect((await apiFetch("https://api.example.com/auth/me")).status).toBe(
        status,
      );
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );
  it.each(["POST", "PATCH", "PUT", "DELETE"])(
    "never retries a failed %s write",
    async (method) => {
      fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
      await expect(
        apiFetch("https://api.example.com/auth/login", { method }),
      ).rejects.toMatchObject({ status: "FETCH_ERROR" });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );
  it("returns successful login unchanged", async () => {
    fetchMock.mockResolvedValue(Response.json({ accessToken: "test-token" }));
    const response = await apiFetch(
      new Request("https://api.example.com/auth/login", {
        method: "POST",
        body: "{}",
      }),
    );
    expect(await response.json()).toEqual({ accessToken: "test-token" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('never retries a failed write passed as a Request', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(apiFetch(new Request('https://api.example.com/auth/login', { method: 'POST', body: '{}' }))).rejects.toMatchObject({ status: 'FETCH_ERROR' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('retains cancellation while a response body is arriving', async () => {
    const controller = new AbortController();
    fetchMock.mockImplementation(async (_input, init) => new Response(new ReadableStream({
      start(stream) { init?.signal?.addEventListener('abort', () => stream.error(new DOMException('Aborted', 'AbortError'))); },
    })));
    const response = await apiFetch('https://api.example.com/buyer/marketplace', { signal: controller.signal });
    const result = expect(response.json()).rejects.toMatchObject({ name: 'AbortError' });
    controller.abort(); await result;
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('times out a response whose headers arrive but body stalls', async () => {
    fetchMock.mockImplementation(async (_input, init) => new Response(new ReadableStream({
      start(stream) { init?.signal?.addEventListener('abort', () => stream.error(new DOMException('Aborted', 'AbortError'))); },
    })));
    const response = await apiFetch('https://api.example.com/buyer/marketplace');
    const result = expect(response.json()).rejects.toMatchObject({ status: 'TIMEOUT_ERROR' });
    await vi.advanceTimersByTimeAsync(API_TIMEOUT_MS); await result;
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("times out a slow read and bounds recovery", async () => {
    fetchMock.mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );
    const result = expect(
      apiFetch("https://api.example.com/buyer/marketplace"),
    ).rejects.toMatchObject({ status: "TIMEOUT_ERROR" });
    await vi.advanceTimersByTimeAsync(API_TIMEOUT_MS * 2 + 500);
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it("cancels without retry when the caller leaves", async () => {
    const controller = new AbortController();
    fetchMock.mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );
    const result = expect(
      apiFetch("https://api.example.com/buyer/marketplace", {
        signal: controller.signal,
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
    controller.abort();
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});
