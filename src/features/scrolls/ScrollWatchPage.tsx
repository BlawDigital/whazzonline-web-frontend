import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_BASE_URL } from "../../core/api/config";
import { apiFetch } from "../../core/api/apiFetch";
import { CommerceLayout } from "../checkout/components/CommerceLayout";

type PublicScroll = {
  id: string;
  caption: string | null;
  mediaUrl: string;
  coverUrl: string | null;
  merchant: { userId: string; storeName: string; logoUrl: string | null };
  products: {
    id: string;
    name: string;
    imageUrls: string[];
    unitPrice: number;
  }[];
  _count: { likes: number; comments: number };
};

export default function ScrollWatchPage() {
  const { id = "" } = useParams();
  const [retry, setRetry] = useState(0);
  const requestKey = `${id}:${retry}`;
  const [result, setResult] = useState<{
    key: string;
    scroll?: PublicScroll;
    error?: string;
  }>();
  const scroll = result?.key === requestKey ? result.scroll : undefined;
  const error = result?.key === requestKey ? result.error : undefined;
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await apiFetch(
          `${API_BASE_URL.replace(/\/$/, "")}/share/scrolls/${encodeURIComponent(id)}/data`,
          { signal: controller.signal },
        );
        if (!response.ok)
          throw new Error(
            response.status === 404
              ? "This Scroll is no longer available."
              : "We couldn’t load this Scroll. Please try again.",
          );
        const data = (await response.json()) as PublicScroll;
        if (!controller.signal.aborted)
          setResult({ key: requestKey, scroll: data });
      } catch (cause) {
        if (!controller.signal.aborted)
          setResult({
            key: requestKey,
            error:
              cause instanceof Error
                ? cause.message
                : "We couldn’t load this Scroll.",
          });
      }
    })();
    return () => controller.abort();
  }, [id, requestKey]);

  return (
    <CommerceLayout>
      <main className="mx-auto max-w-4xl px-4 py-6">
        {!scroll ? (
          <div className="grid min-h-[60dvh] place-content-center gap-5 text-center">
            <p role={error ? "alert" : "status"}>
              {error || "Loading Scroll…"}
            </p>
            {error && (
              <button
                className="text-[#085e55] underline"
                onClick={() => setRetry((value) => value + 1)}
              >
                Try again
              </button>
            )}
            {error && (
              <Link to="/vendors" className="text-[#085e55] underline">
                Explore stores
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <video
              key={scroll.id}
              src={scroll.mediaUrl}
              poster={scroll.coverUrl || undefined}
              controls
              playsInline
              loop
              className="aspect-[9/16] max-h-[80dvh] w-full rounded-2xl bg-black object-contain"
            />
            <section className="py-2">
              <p className="text-sm text-gray-500">Scrolls</p>
              <Link
                to={`/vendors/${encodeURIComponent(scroll.merchant.userId)}`}
                className="mt-2 flex items-center gap-3 text-xl font-semibold"
              >
                {scroll.merchant.logoUrl && (
                  <img
                    src={scroll.merchant.logoUrl}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover"
                  />
                )}
                {scroll.merchant.storeName}
              </Link>
              {scroll.caption && (
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6">
                  {scroll.caption}
                </p>
              )}
              <p className="mt-4 text-xs text-gray-500">
                {scroll._count.likes.toLocaleString()} likes ·{" "}
                {scroll._count.comments.toLocaleString()} comments
              </p>
              <h1 className="mt-8 text-lg font-semibold">Shop this Scroll</h1>
              <div className="mt-4 grid gap-3">
                {scroll.products.map((product) => (
                  <Link
                    key={product.id}
                    to={`/vendors/${encodeURIComponent(scroll.merchant.userId)}/products/${encodeURIComponent(product.id)}`}
                    className="flex items-center gap-4 rounded-2xl border border-gray-100 p-3 hover:bg-gray-50"
                  >
                    {product.imageUrls[0] && (
                      <img
                        src={product.imageUrls[0]}
                        alt=""
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{product.name}</p>
                      <p className="mt-1 text-sm text-[#085e55]">
                        {new Intl.NumberFormat("en-NG", {
                          style: "currency",
                          currency: "NGN",
                        }).format(product.unitPrice)}
                      </p>
                    </div>
                    <span className="text-sm text-[#085e55]">View product</span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </CommerceLayout>
  );
}
