import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { SellerContext } from "../components/layout/SellerLayout";
import { sellerRequest, type Storefront } from "../api/sellerApi";
export function useStorefront() {
  const { user, token } = useOutletContext<SellerContext>();
  const [store, setStore] = useState<Storefront | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    sellerRequest<Storefront>(
      `/vendors/${user.id}/manage-storefront`,
      token,
      "GET",
      undefined,
      controller.signal,
    )
      .then(setStore)
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [user.id, token, revision]);
  return {
    store,
    error,
    loading,
    user,
    token,
    reload: () => {
      setError("");
      setLoading(true);
      setRevision(revision + 1);
    },
  };
}
