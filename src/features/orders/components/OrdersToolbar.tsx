import { Download, Search, SlidersHorizontal } from "lucide-react";
export function OrdersToolbar({
  search,
  onSearch,
  days,
  onDays,
  status,
  onStatus,
  statuses,
  onExport,
  exportDisabled,
}: {
  search: string;
  onSearch: (value: string) => void;
  days: string;
  onDays: (value: string) => void;
  status: string;
  onStatus: (value: string) => void;
  statuses: Array<{ value: string; label: string }>;
  onExport: () => void;
  exportDisabled: boolean;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-3 text-sm">
      <label className="flex h-11 w-full items-center gap-3 rounded-full border border-gray-200 bg-[#fafafa] px-4 text-gray-400 sm:w-[350px]">
        <Search size={17} />
        <input
          type="search"
          aria-label="Search orders"
          placeholder="Search product or order"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-gray-700 outline-none"
        />
      </label>
      <label className="flex items-center gap-2 text-gray-500">
        Sort by:
        <select
          aria-label="Order date range"
          value={days}
          onChange={(e) => onDays(e.target.value)}
          className="rounded-md border border-gray-200 px-2 py-2 text-gray-800"
        >
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="365">Last year</option>
          <option value="all">All time</option>
        </select>
      </label>
      <label className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2.5 sm:ml-auto">
        <SlidersHorizontal size={16} className="text-gray-500" />
        <span className="sr-only">Filters</span>
        <select
          aria-label="Filter order status"
          value={status}
          onChange={(e) => onStatus(e.target.value)}
          className="max-w-[130px] bg-transparent text-gray-600"
        >
          <option value="all">Filters: All</option>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={onExport}
        disabled={exportDisabled}
        className="flex items-center gap-2 rounded-full bg-[#22b162] px-5 py-3 text-white disabled:opacity-50"
      >
        <Download size={17} />
        Export CSV
      </button>
    </div>
  );
}
