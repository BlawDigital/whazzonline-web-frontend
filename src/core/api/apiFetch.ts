export const API_TIMEOUT_MS = 45_000;

export class ApiConnectionError extends Error {
  readonly status: "FETCH_ERROR" | "TIMEOUT_ERROR";
  constructor(status: "FETCH_ERROR" | "TIMEOUT_ERROR") {
    super(
      status === "TIMEOUT_ERROR"
        ? "The connection is taking longer than expected. Please try again."
        : "We could not connect to Whazzonline. Please try again in a moment.",
    );
    this.name = "ApiConnectionError";
    this.status = status;
  }
}

/** One bounded retry for reads only. Never replay a submitted write. */
export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const request = input instanceof Request ? input : undefined;
  const signal = init?.signal ?? request?.signal;
  const method = (init?.method ?? request?.method ?? "GET").toUpperCase();
  const attempts = method === "GET" || method === "HEAD" ? 2 : 1;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (signal?.aborted)
      throw new DOMException("Request cancelled.", "AbortError");
    const controller = new AbortController();
    const abort = () => controller.abort();
    signal?.addEventListener("abort", abort, { once: true });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, API_TIMEOUT_MS);
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
    };
    let retry = false;
    let streaming = false;
    try {
      const response = await fetch(input, {
        ...init,
        signal: controller.signal,
      });
      retry =
        attempt + 1 < attempts && [502, 503, 504].includes(response.status);
      if (!retry) {
        if (!response.body) return response;
        // Keep cancellation/deadline active until the body finishes, too.
        const reader = response.body.getReader();
        const body = new ReadableStream<Uint8Array>({
          async pull(stream) {
            try {
              const result = await reader.read();
              if (result.done) {
                cleanup();
                stream.close();
              } else stream.enqueue(result.value);
            } catch (error) {
              cleanup();
              stream.error(
                timedOut ? new ApiConnectionError("TIMEOUT_ERROR") : error,
              );
            }
          },
          async cancel(reason) {
            cleanup();
            await reader.cancel(reason);
          },
        });
        const result = new Response(body, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
        for (const key of ["url", "redirected", "type"] as const) {
          Object.defineProperty(result, key, { value: response[key] });
        }
        streaming = true;
        return result;
      }
      await response.body?.cancel();
    } catch (error) {
      if (signal?.aborted)
        throw new DOMException("Request cancelled.", "AbortError");
      if (!timedOut && !(error instanceof TypeError)) throw error;
      if (attempt + 1 === attempts)
        throw new ApiConnectionError(
          timedOut ? "TIMEOUT_ERROR" : "FETCH_ERROR",
        );
      retry = true;
    } finally {
      if (!streaming) cleanup();
    }
    if (retry) await new Promise<void>((resolve) => setTimeout(resolve, 500));
  }
  throw new ApiConnectionError("FETCH_ERROR");
}
