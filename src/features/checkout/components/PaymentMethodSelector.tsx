import { Building2, CreditCard, Wallet } from "lucide-react";
import type { PaymentMethod } from "../types/checkout";
const methods: { id: PaymentMethod; label: string; icon: typeof Wallet }[] = [
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "bank", label: "Bank transfer", icon: Building2 },
  { id: "bnpl", label: "BNPL", icon: CreditCard },
];
export function PaymentMethodSelector({
  value,
  onChange,
  guest = false,
}: {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
  guest?: boolean;
}) {
  return (
    <div className="grid max-w-3xl gap-x-10 gap-y-3 sm:grid-cols-2">
      {methods.map((method) => {
        const Icon = method.icon,
          selected = value === method.id,
          unavailable =
            method.id === "bnpl" || (guest && method.id === "wallet");
        return (
          <button
            key={method.id}
            type="button"
            aria-pressed={selected}
            disabled={unavailable}
            title={
              method.id === "bnpl"
                ? "BNPL is not available yet"
                : guest && method.id === "wallet"
                  ? "Sign in to use your wallet"
                  : undefined
            }
            onClick={() => onChange(method.id)}
            className={`flex min-h-14 items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition disabled:opacity-40 ${selected ? "border-[#22b162] bg-[#e9f8f0] text-[#22b162]" : "border-transparent bg-[#f8f8f8]"}`}
          >
            <Icon size={18} className="shrink-0 text-gray-500" />
            <span className="flex-1">
              {method.label}
              {method.id === "bnpl" && (
                <span className="sr-only"> · Not available yet</span>
              )}
            </span>
            <span
              className={`h-4 w-4 rounded-full border ${selected ? "border-[#22b162] bg-[#22b162]" : "border-gray-400"}`}
            />
          </button>
        );
      })}
    </div>
  );
}
