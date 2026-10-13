import { useEffect, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { sellerRequest } from "../seller/api/sellerApi";
type Reviews = {
  average: number;
  total: number;
  items: {
    id: string;
    rating: number;
    comment: string;
    user: {
      firstName?: string;
    };
  }[];
};
export function ProductReviews({ productId }: { productId: string }) {
  const token = useAppSelector((state) => state.auth.accessToken) || "";
  const [data, setData] = useState<Reviews>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    sellerRequest<Reviews>(
      `/merchants/products/${productId}/reviews`,
      token,
      "GET",
      undefined,
      abort.signal,
    )
      .then(setData)
      .catch((cause) => {
        if (!abort.signal.aborted) setError(cause.message);
      });
    return () => abort.abort();
  }, [productId, token, revision]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = new FormData(form);
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/merchants/products/${productId}/reviews`,
        token,
        "POST",
        { rating: Number(value.get("rating")), comment: value.get("comment") },
      );
      form.reset();
      setRevision((v) => v + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to review.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="my-10 rounded-xl border p-6">
      <h2 className="text-xl font-semibold">
        Product reviews{" "}
        {data && `· ${data.average.toFixed(1)} / 5 (${data.total})`}
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        Comments and star ratings from buyers with delivered purchases.
      </p>
      {data?.items.map((item) => (
        <article className="mt-5 border-t pt-4" key={item.id}>
          <p>
            {item.user.firstName || "Buyer"} ·{" "}
            <span aria-label={`${item.rating} out of 5 stars`}>
              {"★".repeat(item.rating)}
              {"☆".repeat(5 - item.rating)}
            </span>
          </p>
          <p className="mt-2 whitespace-pre-wrap text-gray-600">
            {item.comment}
          </p>
        </article>
      ))}
      {token ? (
        <form
          className="mt-6 grid gap-3"
          onSubmit={(event) => void submit(event)}
        >
          <label>
            Star rating
            <select
              className="ml-3 rounded border p-2"
              name="rating"
              defaultValue="5"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} stars
                </option>
              ))}
            </select>
          </label>
          <label>
            Your product comment
            <textarea
              name="comment"
              required
              minLength={3}
              maxLength={2000}
              className="block w-full rounded border p-3"
            />
          </label>
          <button
            disabled={busy}
            className="justify-self-start rounded-full bg-green-600 px-5 py-2 text-white"
          >
            {busy ? "Saving…" : "Save review"}
          </button>
        </form>
      ) : (
        <p className="mt-4">Sign in to add a review.</p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
