import { categoryOptions, standardCategory } from "../../data/productCategories";
import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { MediaImage } from "../../../../shared/media/MediaImage";
import {
  naira,
  priceOf,
  sellerRequest,
  type Storefront,
} from "../../api/sellerApi";
import { StoreEmptyState } from "./StoreEmptyState";
import { StoreProductFilters } from "./StoreProductFilters";
import { initialStoreFilters } from "../../types/storeFilters";
import { StorePageActions } from "./StorePageActions";
type Offer = {
  startsAt: string;
  endsAt: string;
  status: string;
  products: {
    id: string;
  }[];
};
type ProductAction = "PUBLISH" | "UNPUBLISH" | "DRAFT" | "DELETE";
type ActionMenu = { ids: string[]; x: number; y: number };
export function StoreProducts({
  tab,
  store,
  token,
  onChanged,
  aisleNames = [],
  selectedCategories = [],
}: {
  aisleNames?: string[];
  selectedCategories?: string[];
  tab: string;
  store: Storefront;
  token: string;
  onChanged: () => void;
}) {
  const [search, setSearch] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [filters, setFilters] = useState(initialStoreFilters);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(16);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState("");
  const [loadingOffers, setLoadingOffers] = useState(tab === "Offers");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [actionMenu, setActionMenu] = useState<ActionMenu | null>(null);
  const [categoryMenu, setCategoryMenu] = useState<ActionMenu | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const longPress = useRef<{ timer: number; x: number; y: number } | null>(null);
  const longPressOpened = useRef(false);
  const cancelLongPress = () => {
    if (longPress.current) window.clearTimeout(longPress.current.timer);
    longPress.current = null;
  };
  useEffect(() => cancelLongPress, []);
  useEffect(() => {
    if (tab !== "Offers") return;
    const controller = new AbortController();
    sellerRequest<Offer[]>(
      `/vendors/${store.profile.userId}/offers`,
      token,
      "GET",
      undefined,
      controller.signal,
    )
      .then((data) => {
        if (controller.signal.aborted) return;
        const now = Date.now();
        setOffers(
          data.filter(
            (offer) =>
              offer.status !== "DRAFT" &&
              Date.parse(offer.startsAt) <= now &&
              Date.parse(offer.endsAt) > now,
          ),
        );
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingOffers(false);
      });
    return () => controller.abort();
  }, [tab, token, store.profile.userId]);
  const categories = categoryOptions(store.products);
  const products = useMemo(() => {
    const offered = new Set(
      offers.flatMap((offer) => offer.products.map((product) => product.id)),
    );
    return store.products
      .filter(
        (product) =>
          product.status === filters.status &&
          (!selectedCategories.length ||
            selectedCategories.includes(standardCategory(product))) &&
          (!aisleNames.length ||
            aisleNames.includes(product.aisle?.name || "")) &&
          (!search ||
            `${product.name} ${product.mainCategory} ${product.category}`
              .toLowerCase()
              .includes(search.trim().toLowerCase())) &&
          (!filters.category || standardCategory(product) === filters.category) &&
          (filters.stock === "all" ||
            (filters.stock === "in"
              ? product.quantity > 0
              : product.quantity === 0)) &&
          (tab !== "Best Sellers" || (product.salesCount ?? 0) > 0) &&
          (tab !== "Offers" ||
            offered.has(product.id) ||
            priceOf(product) < product.unitPrice),
      )
      .sort((a, b) =>
        filters.sort === "low"
          ? priceOf(a) - priceOf(b)
          : filters.sort === "high"
            ? priceOf(b) - priceOf(a)
            : tab === "Best Sellers"
              ? (b.salesCount ?? 0) - (a.salesCount ?? 0)
              : Date.parse(b.createdAt) - Date.parse(a.createdAt),
      );
  }, [
    store.products,
    tab,
    search,
    filters,
    offers,
    aisleNames,
    selectedCategories,
  ]);
  const filtered =
    !!search ||
    !!selectedCategories.length ||
    !!filters.category ||
    filters.status !== "ACTIVE" ||
    filters.stock !== "all";
  const selectedVisible = products.filter((product) =>
    selectedIds.has(product.id),
  );
  const selectionMode = selectedIds.size > 0;
  const allVisibleSelected =
    products.length > 0 && selectedVisible.length === products.length;
  const toggleProduct = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectVisible = () =>
    setSelectedIds(
      (current) => new Set([...current, ...products.map((p) => p.id)]),
    );
  const clearSelection = () => setSelectedIds(new Set());
  const selectedProducts = (ids: string[]) =>
    store.products.filter((product) => ids.includes(product.id));
  const eligibleIds = (action: ProductAction, ids: string[]) =>
    selectedProducts(ids)
      .filter((product) => {
        if (action === "PUBLISH")
          return product.status !== "ACTIVE" && product.status !== "DELETED";
        if (action === "UNPUBLISH") return product.status === "ACTIVE";
        if (action === "DRAFT") return product.status === "ARCHIVED";
        return product.status !== "DELETED";
      })
      .map((product) => product.id);
  const openActionMenu = (ids: string[], x: number, y: number) => {
    setCategoryMenu(null);
    setActionMenu({ ids, x, y });
  };
  useEffect(() => {
    if (!actionMenu && !categoryMenu) return;
    const close = () => {
      setActionMenu(null);
      setCategoryMenu(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("click", close);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", escape);
    };
  }, [actionMenu, categoryMenu]);
  const applyBulkAction = async (
    action: ProductAction | "CATEGORY",
    productIds: string[],
    category?: string,
  ) => {
    const ids =
      action === "CATEGORY" ? productIds : eligibleIds(action, productIds);
    if (!ids.length) return;
    if (
      action === "DELETE" &&
      !window.confirm(
        `Delete ${ids.length} product${ids.length === 1 ? "" : "s"}? This cannot be undone.`,
      )
    )
      return;
    setBulkBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${store.profile.userId}/products/bulk`,
        token,
        "PATCH",
        {
          action,
          productIds: ids,
          ...(action === "CATEGORY" ? { category } : {}),
        },
      );
      clearSelection();
      setActionMenu(null);
      setCategoryMenu(null);
      onChanged();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update selected products.",
      );
    } finally {
      setBulkBusy(false);
    }
  };
  const actionMenuItems = (ids: string[]) => {
    const actions: {
      action: ProductAction;
      label: string;
      danger?: boolean;
    }[] = [];
    if (eligibleIds("PUBLISH", ids).length === ids.length)
      actions.push({ action: "PUBLISH", label: "Publish" });
    if (eligibleIds("UNPUBLISH", ids).length === ids.length)
      actions.push({ action: "UNPUBLISH", label: "Unpublish" });
    if (eligibleIds("DRAFT", ids).length === ids.length)
      actions.push({ action: "DRAFT", label: "Save as draft" });
    if (eligibleIds("DELETE", ids).length === ids.length)
      actions.push({ action: "DELETE", label: "Delete", danger: true });
    return actions;
  };
  return (
    <section
      className={`store-products [&:not(.with-feature)_.store-empty-products]:min-h-[410px] [&:not(.with-feature)_.store-empty-products]:justify-end [&:not(.with-feature)_.store-empty-products]:[padding:90px_0_8px] max-[700px]:[&:not(.with-feature)_.store-empty-products]:min-h-[370px] ${tab === "All Products" ? "with-feature" : ""}`}
    >
      <form
        className="store-products-toolbar max-[700px]:flex-wrap max-[700px]:gap-[10px] flex items-center justify-between gap-[20px] [margin:18px_0] text-[12px] [color:#687181] [&_>_span]:shrink-0 [&_>_span]:whitespace-nowrap"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchDraft);
          setVisible(16);
        }}
      >
        <div className="store-product-search max-[700px]:gap-[8px] max-[700px]:min-w-[100%] min-w-0 flex items-center gap-[15px] [flex:1]">
          <label className="store-search-input [flex:0_1_340px] min-w-0 flex items-center gap-[13px] [border:1px_solid_#eee] [background:#fafafa] rounded-[999px] h-[38px] [padding:9px_12px] w-[340px] max-w-[100%] [&_input]:w-[100%] [&_input]:min-w-0 [&_input]:[outline:none] [&_input]:[background:transparent] [&_svg]:shrink-0 max-[700px]:[flex:1] max-[700px]:w-[auto]">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search product"
              value={searchDraft}
              onChange={(event) => {
                setSearchDraft(event.target.value);
                if (!event.target.value) setSearch("");
                setVisible(16);
              }}
            />
          </label>
          <button
            className="store-search-submit rounded-[999px] [background:#22b162] [color:white] [padding:10px_23px] text-[13px] font-semibold whitespace-nowrap max-[700px]:[padding:10px_15px]"
            type="submit"
          >
            Search
          </button>
          <button
            type="button"
            className="store-filter-button shrink-0 whitespace-nowrap flex gap-[8px] items-center h-[38px] rounded-[8px] [background:#f4f4f4] p-[10px] text-[11px]"
            onClick={() => setOpen(true)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
        <div className="store-product-sort flex items-center gap-[18px] shrink-0 whitespace-nowrap max-[700px]:grid max-[700px]:w-[100%] max-[700px]:grid-cols-[minmax(0,1fr)_auto] max-[700px]:gap-x-2 max-[700px]:gap-y-2">
          <span>{products.length} items found</span>
          <label className="ml-auto flex min-w-0 items-center gap-2 text-xs text-gray-500">
            Sort by:
            <select
              aria-label="Sort products"
              className="min-w-0 rounded-md border border-gray-200 px-3 py-2"
              value={filters.sort}
              onChange={(event) =>
                setFilters({ ...filters, sort: event.target.value })
              }
            >
              <option value="recent">Newest</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </label>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={Boolean(actionMenu)}
            className="flex h-[38px] items-center gap-1.5 rounded-[8px] border border-[#085e55] px-3 text-xs font-semibold text-[#085e55] hover:bg-[#f5fbf8] max-[700px]:col-span-2 max-[700px]:justify-self-end"
            onClick={(event) => {
              event.stopPropagation();
              const rect = event.currentTarget.getBoundingClientRect();
              openActionMenu(
                [...selectedIds],
                rect.right - 208,
                rect.bottom + 6,
              );
            }}
          >
            Actions <ChevronDown size={15} aria-hidden="true" />
          </button>
        </div>
      </form>
      {selectedIds.size > 0 && (
        <p className="mb-2 text-xs text-[#085e55]" role="status">
          {selectedIds.size} product{selectedIds.size === 1 ? "" : "s"} selected
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
        >
          {error}
        </p>
      )}
      {loadingOffers ? (
        <p
          role="status"
          className="store-community-loading min-h-[260px] grid place-items-center [color:#888] text-[14px]"
        >
          <LoadingSkeleton label="Loading offers" />
        </p>
      ) : products.length ? (
        <>
          <section className="seller-product-grid grid [grid-template-columns:repeat(4,_1fr)] gap-[22px] mt-[30px] [&_button]:text-left [&_button]:min-w-0 [&_img]:w-[100%] [&_img]:[aspect-ratio:1] [&_img]:object-cover [&_img]:[background:#f8f8f8] [&_img]:rounded-[15px] [&_h2]:text-[14px] [&_h2]:mt-[15px] [&_p]:text-[16px] [&_p]:font-semibold [&_small]:text-[11px] [&_small]:[color:#818181] max-[800px]:[grid-template-columns:repeat(2,_1fr)]">
            {products.slice(0, visible).map((product) => (
              <article
                key={product.id}
                className="relative min-w-0 select-none [-webkit-touch-callout:none] [overflow-wrap:anywhere]"
                onDragStart={(event) => event.preventDefault()}
                onContextMenuCapture={(event) => {
                  event.preventDefault();
                  cancelLongPress();
                  longPressOpened.current = true;
                  openActionMenu([product.id], event.clientX, event.clientY);
                }}
                onPointerDownCapture={(event) => {
                  cancelLongPress();
                  longPressOpened.current = false;
                  if (!event.isPrimary || event.button !== 0) return;
                  const { clientX, clientY, pointerId, currentTarget } = event;
                  const timer = window.setTimeout(() => {
                    longPress.current = null;
                    currentTarget.setPointerCapture?.(pointerId);
                    longPressOpened.current = true;
                    openActionMenu([product.id], clientX, clientY);
                  }, 500);
                  longPress.current = { timer, x: clientX, y: clientY };
                }}
                onPointerMoveCapture={(event) => {
                  const start = longPress.current;
                  if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10)
                    cancelLongPress();
                }}
                onPointerUpCapture={cancelLongPress}
                onPointerCancelCapture={cancelLongPress}
                onPointerLeave={cancelLongPress}
                onClickCapture={(event) => {
                  if (!longPressOpened.current || event.detail === 0) return;
                  event.preventDefault();
                  event.stopPropagation();
                  longPressOpened.current = false;
                }}
              >
                {selectionMode && (
                  <label className="absolute left-3 top-3 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white shadow-md">
                    <input
                      aria-label={`Select ${product.name}`}
                      type="checkbox"
                      checked={selectedIds.has(product.id)}
                      onChange={() => toggleProduct(product.id)}
                      className="h-5 w-5 cursor-pointer appearance-auto rounded-[5px] accent-[#085e55]"
                    />
                  </label>
                )}
                <Link draggable={false} className="block h-full" to={`/seller/products/${product.id}`}>
                  <MediaImage
                    src={product.imageUrls[0]}
                    kind="product"
                    alt={product.name}
                  />
                  <h2>{product.name}</h2>
                  <p>{naira(priceOf(product))}</p>
                  <small>
                    {product.quantity} in stock ·{" "}
                    {product.status === "ACTIVE"
                      ? "Published"
                      : product.status === "ARCHIVED"
                        ? "Unpublished"
                        : "Draft"}
                  </small>
                </Link>
              </article>
            ))}
          </section>
          {tab === "Offers" && (
            <Link
              className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline store-manage-offers mt-[25px]"
              to="/seller/offers"
            >
              Manage offers
            </Link>
          )}
          <StorePageActions
            label="View more products"
            hasMore={visible < products.length}
            onMore={() => setVisible((value) => value + 16)}
          />
        </>
      ) : !error ? (
        <StoreEmptyState kind={tab} filtered={filtered} />
      ) : null}
      {open && (
        <StoreProductFilters
          value={filters}
          categories={categories}
          onChange={(value) => {
            setFilters(value);
            setVisible(16);
          }}
          onClose={() => setOpen(false)}
        />
      )}
      {actionMenu && (
        <div
          role="menu"
          aria-label="Product actions"
          className="fixed z-50 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl [&_button]:block [&_button]:w-full [&_button]:rounded-lg [&_button]:px-3 [&_button]:py-2.5 [&_button]:text-left [&_button]:text-sm [&_button:hover]:bg-gray-50 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:text-gray-400"
          style={{
            left: Math.max(12, Math.min(actionMenu.x, window.innerWidth - 220)),
            top: Math.max(12, Math.min(actionMenu.y, window.innerHeight - 280)),
          }}
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              if (allVisibleSelected) clearSelection();
              else selectVisible();
              setActionMenu(null);
            }}
          >
            {allVisibleSelected ? "Deselect all" : "Select all"}
          </button>
          {actionMenu.ids.length > 0 && (
            <>
              <div className="my-1 border-t border-gray-100" />
              {actionMenu.ids.length === 1 &&
                !selectedIds.has(actionMenu.ids[0]) && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      toggleProduct(actionMenu.ids[0]);
                      setActionMenu(null);
                    }}
                  >
                    Select product
                  </button>
                )}
              {actionMenuItems(actionMenu.ids).map(
                ({ action, label, danger }) => (
                  <button
                    type="button"
                    role="menuitem"
                    disabled={bulkBusy}
                    className={
                      danger ? "text-red-700 hover:!bg-red-50" : undefined
                    }
                    key={action}
                    onClick={() => void applyBulkAction(action, actionMenu.ids)}
                  >
                    {label}
                  </button>
                ),
              )}
              <button
                type="button"
                role="menuitem"
                disabled={bulkBusy}
                onClick={() => {
                  setCategoryMenu(actionMenu);
                  setActionMenu(null);
                }}
              >
                Update category
              </button>
            </>
          )}
        </div>
      )}
      {categoryMenu && (
        <div
          role="menu"
          aria-label="Choose a category"
          className="fixed z-50 max-h-72 w-60 overflow-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl [&_button]:block [&_button]:w-full [&_button]:rounded-lg [&_button]:px-3 [&_button]:py-2.5 [&_button]:text-left [&_button]:text-sm [&_button:hover]:bg-gray-50"
          style={{
            left: Math.max(
              12,
              Math.min(categoryMenu.x, window.innerWidth - 268),
            ),
            top: Math.max(
              12,
              Math.min(categoryMenu.y, window.innerHeight - 300),
            ),
          }}
          onClick={(event) => event.stopPropagation()}
        >
          <p className="px-3 py-2 text-xs font-semibold text-gray-500">
            Update category
          </p>
          {categories.map((category) => (
            <button
              type="button"
              role="menuitem"
              disabled={bulkBusy}
              key={category}
              onClick={() =>
                void applyBulkAction("CATEGORY", categoryMenu.ids, category)
              }
            >
              {category}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
