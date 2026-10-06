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
      className="seller-dialog store-filter-dialog"
      onCancel={onClose}
    >
      <div className="seller-dialog-heading">
        <h2>Product filters</h2>
        <button aria-label="Close filters" onClick={onClose}>
          <X />
        </button>
      </div>
      <label className="seller-field">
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
      <label className="seller-field">
        Product status
        <select
          value={value.status}
          onChange={(event) =>
            onChange({ ...value, status: event.target.value })
          }
        >
          <option value="ACTIVE">Live products</option>
          <option value="ARCHIVED">Archived products</option>
          <option value="DRAFT">Draft products</option>
          <option value="DELETED">Deleted products</option>
        </select>
      </label>
      <label className="seller-field">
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
      <label className="seller-field">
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
      <div className="store-page-actions">
        <button
          className="seller-button subtle"
          onClick={() => onChange(initialStoreFilters)}
        >
          Reset filters
        </button>
        <button className="seller-button green" onClick={onClose}>
          Done
        </button>
      </div>
    </dialog>
  );
}
