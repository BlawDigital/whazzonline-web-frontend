import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { shareUrl } from "../sharing/shareUrl";
export function ShareLink({ path, title }: { path: string; title: string }) {
  const [message, setMessage] = useState(""),
    [fallback, setFallback] = useState(false);
  const url = shareUrl(path);
  async function share(copy = false) {
    try {
      if (!copy && navigator.share) await navigator.share({ title, url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied.");
      } else setFallback(true);
    } catch (cause) {
      if (!(cause instanceof DOMException && cause.name === "AbortError"))
        setFallback(true);
    }
  }
  return (
    <div className="my-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void share()}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-xs font-medium"
        >
          <Share2 size={15} />
          Share product
        </button>
        <button
          type="button"
          onClick={() => void share(true)}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-xs font-medium"
        >
          <Copy size={15} />
          Copy link
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2 text-xs text-green-700">
          {message}
        </p>
      )}
      {fallback && (
        <label className="mt-2 block text-xs">
          Copy product link
          <input
            aria-label="Product link"
            readOnly
            value={url}
            onFocus={(event) => event.target.select()}
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>
      )}
    </div>
  );
}
