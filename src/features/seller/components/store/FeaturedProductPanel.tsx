import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import {
  assetUrl,
  naira,
  priceOf,
  sellerRequest,
  type Storefront,
} from "../../api/sellerApi";
export function FeaturedProductPanel({
  store,
  token,
  onSaved,
  compact = false,
}: {
  store: Storefront;
  token: string;
  onSaved: () => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState(
    store.profile.featuredProductId ?? "",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const products = store.products.filter((p) => p.status === "ACTIVE");
  const featured = products.find(
    (p) => p.id === store.profile.featuredProductId,
  );
  async function save() {
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${store.profile.userId}/storefront`,
        token,
        "PATCH",
        { featuredProductId: selection || null },
      );
      setOpen(false);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save feature.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <section
        className={
          compact
            ? "store-feature-compact"
            : "store-feature-panel isolate h-[380px] bg-[#0b0505] rounded-2xl relative flex items-center overflow-hidden text-white max-[800px]:h-[250px]"
        }
        aria-label="Featured product"
      >
        {featured && !compact && (
          <>
            <div className="store-feature-copy relative z-10 [padding:35px_50px] w-[60%] [&_small]:[color:#6cde9d] [&_h2]:text-[32px] [&_h2]:font-semibold [&_h2]:leading-[1.3] [&_h2]:[margin:12px_0] [&_p]:[margin:15px_0] max-[600px]:p-[20px] max-[600px]:w-[60%] max-[600px]:[&_h2]:text-[21px]">
              <small>Featured product</small>
              <h2>{featured.name}</h2>
              <p>{naira(priceOf(featured))}</p>
              <Link
                className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
                to={`/seller/products/${featured.id}`}
              >
                View product
              </Link>
            </div>
            <img
              src={assetUrl(featured.imageUrls[0])}
              alt={featured.name}
              className="absolute inset-0 -z-10 h-full w-full object-cover p-0"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-linear-to-r from-black/85 via-black/40 to-transparent"
            />
          </>
        )}
        <button
          className={
            compact
              ? ""
              : "store-feature-edit z-20 absolute right-[20px] bottom-[16px] [background:#ffffff20] [border:1px_solid_#ffffff50] rounded-[25px] [padding:8px_16px] text-[12px] max-[600px]:bottom-[10px] max-[600px]:right-[10px]"
          }
          onClick={() => {
            setSelection(store.profile.featuredProductId ?? "");
            setOpen(true);
          }}
        >
          {featured ? "Change featured product" : "Select featured product"}
        </button>
      </section>
      {open && (
        <dialog
          className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] seller-dialog [border:1px_solid_#eee] rounded-[22px] p-[28px] [width:min(520px,_calc(100vw_-_32px))] max-h-[85vh] overflow-auto [color:#222] [box-shadow:0_15px_80px_#0002] [&::backdrop]:[background:#0005] [&_h2]:text-[20px] [&_h2]:font-semibold [&_>_p]:text-[13px] [&_>_p]:[color:#777] [&_>_p]:mb-[15px] [&_>_.seller-button]:w-[100%] [&_>_.seller-button]:mt-[20px]"
          ref={dialog}
          onCancel={() => setOpen(false)}
        >
          <div className="seller-dialog-heading flex items-center justify-between gap-[20px] mb-[16px]">
            <h2>Feature a product</h2>
            <button
              aria-label="Close product selector"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
          </div>
          <p>
            Choose the product buyers see on your store, Vendors, and
            Marketplace.
          </p>
          <div className="feature-choices max-h-[360px] overflow-auto [&_label]:flex [&_label]:items-center [&_label]:gap-[12px] [&_label]:p-[12px] [&_label]:[border-bottom:1px_solid_#eee] [&_label]:text-[14px] [&_input]:[accent-color:#22b164] [&_img]:w-[55px] [&_img]:h-[55px] [&_img]:object-cover [&_small]:block [&_small]:[color:#777] [&_small]:mt-[5px]">
            <label>
              <input
                type="radio"
                name="feature"
                checked={!selection}
                onChange={() => setSelection("")}
              />
              No featured product
            </label>
            {products.map((p) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="feature"
                  checked={selection === p.id}
                  onChange={() => setSelection(p.id)}
                />
                <img src={assetUrl(p.imageUrls[0])} alt="" />
                <span>
                  {p.name}
                  <small>{naira(priceOf(p))}</small>
                </span>
              </label>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <button
            className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
            disabled={busy}
            onClick={() => void save()}
          >
            {busy ? "Saving…" : "Save featured product"}
          </button>
        </dialog>
      )}
    </>
  );
}
