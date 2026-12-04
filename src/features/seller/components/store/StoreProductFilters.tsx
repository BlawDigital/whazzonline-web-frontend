import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import {
  initialStoreFilters,
  type StoreFilters,
} from "../../types/storeFilters";
export function StoreProductFilters({
  value,
  onChange,
  categories,
  onClose,
}: {
  value: StoreFilters;
  onChange: (value: StoreFilters) => void;
  categories: string[];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] seller-dialog [border:1px_solid_#eee] rounded-[22px] p-[28px] [width:min(520px,_calc(100vw_-_32px))] max-h-[85vh] overflow-auto [color:#222] [box-shadow:0_15px_80px_#0002] [&::backdrop]:[background:#0005] [&_h2]:text-[20px] [&_h2]:font-semibold [&_>_p]:text-[13px] [&_>_p]:[color:#777] [&_>_p]:mb-[15px] [&_>_.seller-button]:w-[100%] [&_>_.seller-button]:mt-[20px] store-filter-dialog [width:min(500px,_92vw)]"
      onCancel={onClose}
    >
      <div className="seller-dialog-heading flex items-center justify-between gap-[20px] mb-[16px]">
        <h2>Product filters</h2>
        <button aria-label="Close filters" onClick={onClose}>
          <X />
        </button>
      </div>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Category
        <select
          value={value.category}
          onChange={(event) =>
            onChange({ ...value, category: event.target.value })
          }
        >
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Product status
        <select
          value={value.status}
          onChange={(event) =>
            onChange({ ...value, status: event.target.value })
          }
        >
          <option value="ACTIVE">Published products</option>
          <option value="ARCHIVED">Unpublished products</option>
          <option value="DRAFT">Draft products</option>
          <option value="DELETED">Deleted products</option>
        </select>
      </label>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Availability
        <select
          value={value.stock}
          onChange={(event) =>
            onChange({ ...value, stock: event.target.value })
          }
        >
          <option value="all">All stock levels</option>
          <option value="in">In stock</option>
          <option value="out">Out of stock</option>
        </select>
      </label>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Sort by
        <select
          value={value.sort}
          onChange={(event) => onChange({ ...value, sort: event.target.value })}
        >
          <option value="recent">Most recent</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </label>
      <div className="store-page-actions flex gap-[15px] items-center justify-center [margin:35px_0_0] [&.vertical]:flex-col [&.vertical]:[margin:45px_0_10px] [&.vertical]:gap-[14px] [&_.seller-button]:min-h-[44px] [&_.seller-button]:text-[12px] [&_.seller-button]:[padding:12px_28px] [&_button:disabled]:cursor-default max-[700px]:flex-wrap">
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] subtle"
          onClick={() => onChange(initialStoreFilters)}
        >
          Reset filters
        </button>
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          onClick={onClose}
        >
          Done
        </button>
      </div>
    </dialog>
  );
}
