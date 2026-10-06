import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { SellerContext } from "../components/layout/SellerLayout";
import { sellerRequest } from "../api/sellerApi";
import type { SellerOrder } from "./types";
import { normalizeSellerOrder } from "./orderPresentation";

export function useSellerOrder(orderId: string) {
  const state = useSellerResource<SellerOrder>(`/seller/orders/${orderId}`);
  return {
    ...state,
    data: state.data ? normalizeSellerOrder(state.data) : undefined,
  };
}

export function useSellerResource<T>(path: string, pollMs = 15000) {
  const { token } = useOutletContext<SellerContext>();
  const [snapshot, setSnapshot] = useState<{ path: string; data: T }>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((v) => v + 1), []);
  useEffect(() => {
    const abort = new AbortController();
    async function fetchData() {
      try {
        const data = await sellerRequest<T>(
          path,
          token,
          "GET",
          undefined,
          abort.signal,
        );
        if (!abort.signal.aborted) {
          setSnapshot({ path, data });
          setError("");
        }
      } catch (cause) {
        if (!abort.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load this page.",
          );
      } finally {
        if (!abort.signal.aborted) setLoading(false);
      }
    }
    void fetchData();
    const timer = window.setInterval(() => {
      if (!document.hidden) void fetchData();
    }, pollMs);
    const focus = () => void fetchData();
    window.addEventListener("focus", focus);
    return () => {
      abort.abort();
      clearInterval(timer);
      window.removeEventListener("focus", focus);
    };
  }, [path, token, revision, pollMs]);
  return {
    data: snapshot?.path === path ? snapshot.data : undefined,
    error,
    loading: loading || (snapshot?.path !== path && !error),
    reload,
    token,
  };
}
