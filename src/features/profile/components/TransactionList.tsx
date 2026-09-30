import { ChevronRight } from "lucide-react";
import type { WalletTransaction } from "../api/profileFinanceApi";

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(
    amount,
  );

export function TransactionList({ items }: { items: WalletTransaction[] }) {
  if (!items.length)
    return (
      <p className="rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
        No transactions match your selection.
      </p>
    );
  return (
    <div className="overflow-hidden rounded-[20px] border border-gray-100">
      {items.map((item) => {
        const credit = item.amount >= 0;
        return (
          <div
            key={item.id}
            className="flex min-h-20 items-center gap-3 border-b border-gray-100 px-4 py-3 last:border-b-0 sm:px-5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
              <ChevronRight
                size={17}
                className={credit ? "text-[#24b565]" : "text-[#ff5c5c]"}
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {item.description || item.type.replaceAll("_", " ")}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {new Intl.DateTimeFormat("en-NG", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(item.createdAt))}
              </p>
            </div>
            <div className="text-right">
              <p
                className={`whitespace-nowrap text-sm font-semibold ${credit ? "text-[#24b565]" : "text-[#ff5c5c]"}`}
              >
                {credit ? "+" : "−"}
                {formatMoney(Math.abs(item.amount))}
              </p>
              {item.status !== "COMPLETED" && (
                <span className="text-xs text-gray-400">
                  {item.status.toLowerCase()}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
