import { useState } from "react";
import { CircleAlert, TrendingDown } from "lucide-react";
import { assetUrl, naira } from "../seller/api/sellerApi";
import type { SellerProduct } from "../seller/types/seller";
import { MediaImage } from "../../shared/media/MediaImage";
import { OfferModal, OfferSearch, primaryButton } from "./OfferShared";
export function OfferProductPicker({
  products,
  selected,
  onSelected,
  onRefresh,
}: {
  products: SellerProduct[];
  selected: string[];
  onSelected: (ids: string[]) => void;
  onRefresh: () => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [limit, setLimit] = useState(16);
  const [warning, setWarning] = useState<SellerProduct | null>(null);
  const active = products.filter((p) => p.status === "ACTIVE");
  const filtered = active
    .filter(
      (p) =>
        p.name.toLowerCase().includes(search.trim().toLowerCase()) &&
        (filter === "In Stock"
          ? p.quantity > 0
          : filter === "Low Stock"
            ? p.quantity > 0 && p.quantity <= 5
            : filter === "Best Sellers"
              ? (p.salesCount || 0) > 0
              : true),
    )
    .sort((a, b) =>
      filter === "Best Sellers" ? (b.salesCount || 0) - (a.salesCount || 0) : 0,
    );
  const eligible = filtered.filter((p) => p.quantity > 0).slice(0, 50);
  const allSelected =
    eligible.length > 0 && eligible.every((p) => selected.includes(p.id));
  function toggle(p: SellerProduct) {
    if (selected.includes(p.id)) {
      onSelected(selected.filter((id) => id !== p.id));
      return;
    }
    if (!p.quantity) {
      setWarning(p);
      return;
    }
    if (selected.length >= 50) return;
    onSelected([...selected, p.id]);
    if (p.quantity <= 5) setWarning(p);
  }
  return (
    <section>
      {selected.some(
        (id) => !active.some((p) => p.id === id && p.quantity > 0),
      ) && (
        <p role="alert" className="mb-4 text-xs text-red-700">
          A selected product is no longer available.{" "}
          <button
            type="button"
            className="underline"
            onClick={() =>
              onSelected(
                selected.filter((id) =>
                  active.some((p) => p.id === id && p.quantity > 0),
                ),
              )
            }
          >
            Remove unavailable products
          </button>
        </p>
      )}
      <OfferSearch
        search={search}
        onSearch={(v) => {
          setSearch(v);
          setLimit(16);
        }}
        filter={filter}
        onFilter={(v) => {
          setFilter(v);
          setLimit(16);
        }}
        filters={["All", "In Stock", "Best Sellers", "Low Stock"]}
      >
        <div className="ml-auto flex items-center gap-4 text-xs text-[#748090]">
          <span aria-live="polite">{selected.length} of 50 selected</span>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#22b162]"
              checked={allSelected}
              onChange={() => {
                if (allSelected)
                  onSelected(
                    selected.filter((id) => !eligible.some((p) => p.id === id)),
                  );
                else {
                  const ids = [
                    ...new Set([...selected, ...eligible.map((p) => p.id)]),
                  ].slice(0, 50);
                  onSelected(ids);
                  setWarning(
                    eligible.find(
                      (p) => p.quantity <= 5 && !selected.includes(p.id),
                    ) || null,
                  );
                }
              }}
            />
            Select All
          </label>
        </div>
      </OfferSearch>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {filtered.slice(0, limit).map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={selected.includes(p.id)}
            onClick={() => toggle(p)}
            disabled={
              selected.length >= 50 &&
              !selected.includes(p.id) &&
              p.quantity > 0
            }
            className={`relative min-w-0 rounded-lg border bg-white p-2.5 pb-6 text-left shadow-[0_2px_5px_#0000001a] ${selected.includes(p.id) ? "border-[#22b162]" : "border-[#f0f0f0]"}`}
          >
            <div className="relative aspect-[1.13] overflow-hidden rounded-md bg-[#f7f7f7]">
              <MediaImage
                src={assetUrl(p.imageUrls[0])}
                kind="product"
                alt={p.name}
                className="h-full w-full object-contain p-4 sm:p-6"
              />
              {selected.includes(p.id) && (
                <span className="absolute left-4 top-4 h-3.5 w-3.5 rounded-full border-[4px] border-[#bce8cd] bg-[#22b162]" />
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-1">
              <strong className="text-sm">{naira(p.unitPrice)}</strong>
              {!p.quantity && (
                <span className="text-[10px] font-semibold text-red-500">
                  Out of stock
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs leading-5 sm:text-sm">{p.name}</p>
          </button>
        ))}
      </div>
      {!filtered.length && (
        <p className="py-16 text-center text-sm text-gray-500">
          {active.length
            ? "No products match this search or filter."
            : "Add an active product to your store before creating an offer."}
        </p>
      )}
      <div className="mt-10 flex flex-col items-center gap-3">
        {limit < filtered.length && (
          <button
            type="button"
            onClick={() => setLimit((n) => n + 16)}
            className="rounded-full border border-[#eee] px-7 py-3 text-xs"
          >
            View more products
          </button>
        )}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="rounded-full border border-[#eee] px-6 py-3 text-xs"
        >
          Back to Top
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="text-xs text-green-700 underline"
        >
          Refresh inventory
        </button>
      </div>
      {warning && (
        <OfferModal
          title={warning.quantity ? "Low Inventory" : "Out of Stock"}
          onClose={() => setWarning(null)}
        >
          <div className="py-3 text-center">
            <span
              className={`mx-auto mb-8 grid h-20 w-20 place-items-center rounded-full text-white ${warning.quantity ? "bg-[#e9a400]" : "bg-red-600"}`}
            >
              {warning.quantity ? (
                <TrendingDown size={38} />
              ) : (
                <CircleAlert size={38} />
              )}
            </span>
            <h3 className="text-xl font-medium">
              {warning.quantity ? "Low Inventory" : "Out of Stock"}
            </h3>
            <p className="mt-2 text-xs leading-5 text-[#8d8d8d]">
              {warning.quantity
                ? `Only ${warning.quantity} left in stock. Running an offer on this product may sell it out quickly. Make sure you can fulfil all orders.`
                : "Out of stock — cannot be added to this offer."}
            </p>
            {warning.quantity ? (
              <button
                className={`${primaryButton} mt-9`}
                onClick={() => setWarning(null)}
              >
                Ok
              </button>
            ) : (
              <>
                <a
                  className={`${primaryButton} mt-9`}
                  href={`/seller/products/${warning.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Restock this product
                </a>
                <button
                  className="mt-5 text-xs underline underline-offset-4"
                  onClick={() => {
                    onSelected(selected.filter((id) => id !== warning.id));
                    setWarning(null);
                  }}
                >
                  Continue without this product
                </button>
              </>
            )}
          </div>
        </OfferModal>
      )}
    </section>
  );
}
