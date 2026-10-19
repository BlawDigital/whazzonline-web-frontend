import { CroppedMediaField } from "../../shared/media/CroppedMediaField";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { sellerRequest } from "../seller/api/sellerApi";
export type MerchantPost = {
  id: string;
  title: string;
  caption: string;
  topic: string;
  mediaUrl: string;
  mediaType: string;
  trusted: boolean;
  merchant: {
    userId: string;
    storeName: string;
  };
};
export function MerchantFeed({
  kind,
  merchantId,
  savedOnly = false,
  verified = false,
  title,
  manage = false,
  isBusiness = false,
}: {
  kind: "STORY" | "SCROLL";
  merchantId?: string;
  savedOnly?: boolean;
  verified?: boolean;
  title: string;
  manage?: boolean;
  isBusiness?: boolean;
}) {
  const token = useAppSelector((state) => state.auth.accessToken) ?? "";
  const [media, setMedia] = useState<File | null>(null);
  const [items, setItems] = useState<MerchantPost[]>([]);
  const [more, setMore] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    if (!token && !merchantId) return;
    const query = new URLSearchParams({
      kind,
      limit: "50",
      savedOnly: String(savedOnly),
      verified: String(verified),
      ...(merchantId ? { merchantId } : {}),
    });
    sellerRequest<{
      items: MerchantPost[];
      hasMore: boolean;
    }>(
      `/merchants/${token ? "feed" : `${merchantId}/content`}?${query}`,
      token,
      "GET",
      undefined,
      abort.signal,
    )
      .then((data) => {
        setItems(data.items);
        setMore(data.hasMore);
        setError("");
      })
      .catch((cause) => {
        if (!abort.signal.aborted) setError(cause.message);
      });
    return () => abort.abort();
  }, [kind, merchantId, savedOnly, verified, token, revision]);
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!media) {
      setError("Choose and preview your media before publishing.");
      return;
    }
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    try {
      const data = new FormData(form);
      data.set("kind", kind);
      data.set("media", media);
      await sellerRequest("/merchants/content", token, "POST", data);
      form.reset();
      setMedia(null);
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    setBusy(true);
    try {
      await sellerRequest(`/merchants/content/${id}`, token, "DELETE");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete.");
    } finally {
      setBusy(false);
    }
  }
  async function loadMore() {
    setBusy(true);
    try {
      const query = new URLSearchParams({
        kind,
        offset: String(items.length),
        limit: "20",
        savedOnly: String(savedOnly),
        verified: String(verified),
        ...(merchantId ? { merchantId } : {}),
      });
      const data = await sellerRequest<{
        items: MerchantPost[];
        hasMore: boolean;
      }>(
        `/merchants/${token ? "feed" : `${merchantId}/content`}?${query}`,
        token,
      );
      setItems((value) => [...value, ...data.items]);
      setMore(data.hasMore);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load more.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="my-8 rounded-2xl border border-gray-200 bg-white p-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      {kind === "SCROLL" && (
        <p className="mt-2 text-sm text-gray-500">
          Learn, discover and hear from businesses you trust.
        </p>
      )}
      {!token && !merchantId && (
        <Link to="/auth/login" className="text-green-700">
          Sign in to see merchant updates
        </Link>
      )}
      {error && (
        <p role="alert" className="my-3 text-red-700">
          {error}
        </p>
      )}
      {(token || merchantId) && !items.length && !error && (
        <p className="my-4 text-[12px] text-gray-500">
          {savedOnly
            ? "Save merchant contacts to see their Stories here."
            : "No updates yet."}
        </p>
      )}
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(expanded ? items : items.slice(0, 3)).map((post) => (
          <article
            key={post.id}
            className="overflow-hidden rounded-xl border border-gray-200"
          >
            {post.mediaType === "VIDEO" ? (
              <video
                className="aspect-4/3 w-full bg-black"
                src={post.mediaUrl}
                controls
                playsInline
                preload="metadata"
              />
            ) : (
              <img
                className="aspect-4/3 w-full object-cover"
                src={post.mediaUrl}
                alt={post.title}
                loading="lazy"
              />
            )}
            <div className="p-4">
              <Link
                to={`/vendors/${post.merchant.userId}`}
                className="text-sm text-green-700"
              >
                {post.merchant.storeName}
              </Link>
              {post.trusted && (
                <span className="ml-2 text-xs text-gray-500">
                  Trusted by you
                </span>
              )}
              <h3 className="mt-2 font-semibold">{post.title}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                {post.caption}
              </p>
              <p className="mt-2 text-xs text-gray-500">
                {post.topic.replaceAll("_", " ")}
              </p>
              {manage && (
                <button
                  className="mt-3 text-sm text-red-700"
                  disabled={busy}
                  onClick={() => void remove(post.id)}
                >
                  Delete update
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!expanded && items.length > 3 && (
        <button
          className="mt-5 rounded-full border border-gray-200 px-5 py-2"
          onClick={() => setExpanded(true)}
        >
          View more
        </button>
      )}
      {expanded && more && (
        <button
          disabled={busy}
          className="mt-5 rounded-full border border-gray-200 px-5 py-2"
          onClick={() => void loadMore()}
        >
          Load more
        </button>
      )}
      {manage && (kind === "STORY" || isBusiness) && (
        <details className="mt-6">
          <summary className="cursor-pointer font-medium text-green-700">
            Create {kind === "STORY" ? "Story" : "SCROLL"}
          </summary>
          <form
            onSubmit={(event) => void upload(event)}
            className="mt-4 grid gap-3"
          >
            <label>
              Title
              <input
                name="title"
                required
                minLength={2}
                maxLength={120}
                className="block w-full rounded-lg border border-gray-200 p-3"
              />
            </label>
            <label>
              Topic
              <select
                name="topic"
                className="ml-3 rounded border border-gray-200 p-2"
              >
                {[
                  "UPDATE",
                  "NEW_IN",
                  "BEST_SELLER",
                  "HOW_TO",
                  "FAQ",
                  "OFFER",
                  "ANNOUNCEMENT",
                  "PARTNERSHIP",
                ].map((topic) => (
                  <option key={topic}>{topic}</option>
                ))}
              </select>
            </label>
            <label>
              Caption
              <textarea
                name="caption"
                maxLength={3000}
                className="block w-full rounded-lg border border-gray-200 p-3"
              />
            </label>
            <CroppedMediaField
              value={media}
              onChange={setMedia}
              videoOnly={kind === "SCROLL"}
            />
            <p className="text-sm text-gray-500">Maximum 50 MB.</p>
            <button
              disabled={busy}
              className="justify-self-start rounded-full bg-green-600 px-6 py-3 text-white"
            >
              {busy ? "Publishing…" : "Publish"}
            </button>
          </form>
        </details>
      )}
    </section>
  );
}
export function SaveMerchant({ merchantId }: { merchantId: string }) {
  const token = useAppSelector((state) => state.auth.accessToken) ?? "";
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (token)
      sellerRequest<{
        merchantIds: string[];
      }>("/merchants/contacts", token)
        .then((data) => {
          if (active) setSaved(data.merchantIds.includes(merchantId));
        })
        .catch((cause) => {
          if (active) setError(cause.message);
        });
    return () => {
      active = false;
    };
  }, [token, merchantId]);
  async function toggle() {
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/merchants/${merchantId}/contact`,
        token,
        saved ? "DELETE" : "POST",
      );
      setSaved(!saved);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save contact.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="my-4">
      {token ? (
        <button
          disabled={busy}
          aria-pressed={saved}
          onClick={() => void toggle()}
          className="rounded-full border border-green-600 px-5 py-2 text-[12px] text-green-700"
        >
          {busy
            ? "Saving…"
            : saved
              ? "Saved contact · Remove"
              : "Save merchant contact"}
        </button>
      ) : (
        <Link to="/auth/login" className="text-[12px]">
          Sign in to save this merchant
        </Link>
      )}
      <p className="mt-2 text-sm text-gray-500 text-[12px]">
        Save this contact for regular offers and Stories on Home.
      </p>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
