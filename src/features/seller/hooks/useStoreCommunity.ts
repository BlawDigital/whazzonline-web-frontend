import { useEffect, useRef, useState } from "react";
import { sellerRequest } from "../api/sellerApi";
export type StoreReview = {
  id: string;
  reviewerName: string;
  avatarUrl?: string;
  location: string;
  reason: string;
  createdAt: string;
  rating: number | null;
  helpfulCount: number;
  notHelpfulCount: number;
  viewerVote: boolean | null;
};
export type StoreTrustee = Pick<
  StoreReview,
  "id" | "reviewerName" | "avatarUrl" | "location"
> & { role: string };
export function useStoreCommunity<T>(
  userId: string,
  token: string,
  kind: "reviews" | "trustees",
  search = "",
  sort = "recent",
) {
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify([userId, token, kind, search, sort, revision]);
  const [result, setResult] = useState<{
    key: string;
    items: T[];
    total: number;
    error: string;
  }>({ key: "", items: [], total: 0, error: "" });
  const [moreState, setMoreState] = useState({ key: "", busy: false });
  const moreRequest = useRef<AbortController | null>(null);
  const loading = result.key !== key;
  const items = loading ? [] : result.items;
  const total = loading ? 0 : result.total;
  const error = loading ? "" : result.error;
  const moreBusy = moreState.key === key && moreState.busy;
  useEffect(() => {
    const controller = new AbortController();
    moreRequest.current?.abort();
    const query = new URLSearchParams({ search, sort, limit: "10" });
    sellerRequest<{ total: number; reviews?: T[]; trustees?: T[] }>(
      `/vendors/${userId}/${kind}?${query}`,
      token,
      "GET",
      undefined,
      controller.signal,
    )
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            items: data[kind] ?? [],
            total: data.total,
            error: "",
          });
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            items: [],
            total: 0,
            error:
              cause instanceof Error
                ? cause.message
                : "Unable to load the store community.",
          });
      });
    return () => {
      controller.abort();
      moreRequest.current?.abort();
    };
  }, [userId, token, kind, search, sort, key]);
  async function more() {
    if (loading || moreBusy || items.length >= total) return;
    const controller = new AbortController();
    moreRequest.current = controller;
    setMoreState({ key, busy: true });
    try {
      const query = new URLSearchParams({
        search,
        sort,
        offset: String(items.length),
        limit: "10",
      });
      const data = await sellerRequest<{
        total: number;
        reviews?: T[];
        trustees?: T[];
      }>(
        `/vendors/${userId}/${kind}?${query}`,
        token,
        "GET",
        undefined,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setResult((current) =>
        current.key === key
          ? {
              key,
              items: [...current.items, ...(data[kind] ?? [])],
              total: data.total,
              error: "",
            }
          : current,
      );
    } catch (cause) {
      if (controller.signal.aborted) return;
      setResult((current) =>
        current.key === key
          ? {
              ...current,
              error:
                cause instanceof Error ? cause.message : "Unable to load more.",
            }
          : current,
      );
    } finally {
      if (!controller.signal.aborted) setMoreState({ key, busy: false });
    }
  }
  return {
    items,
    total,
    loading,
    error,
    more,
    moreBusy,
    reload: () => setRevision((value) => value + 1),
  };
}
