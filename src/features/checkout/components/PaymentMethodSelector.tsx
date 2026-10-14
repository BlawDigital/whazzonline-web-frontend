import { Banknote, Building2, CreditCard } from "lucide-react";

import type { PaymentMethod } from "../types/checkout";

const methods: Array<{
  id: PaymentMethod;
  label: string;
  icon: typeof CreditCard;
  description: string;
}> = [
  {
    id: "bank",
    label: "Merchant bank transfer",
    icon: Building2,
    description:
      "Receive an invoice and pay the merchant directly",
  },
  {
    id: "pay_on_delivery",
    label: "Pay on delivery",
    icon: Banknote,
    description: "Agree payment on delivery with the merchant",
  },
];

export function PaymentMethodSelector({
  value,
  onChange,
}: {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
      {methods.map((method) => {
        const Icon = method.icon;
        const selected = value === method.id;

        return (
          <button
            key={method.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(method.id)}
            className={`flex min-h-16 items-center gap-3 rounded-lg border px-4 py-3 text-left transition ${
              selected
                ? "border-[#20ad65] bg-[#e9f8f0] text-[#15884e]"
                : "border-[#efefef] bg-[#fafafa] text-[#444] hover:border-[#cfcfcf]"
            }`}
          >
            <Icon size={18} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{method.label}</span>
              <span className="mt-1 block text-xs text-[#777]">
                {method.description}
              </span>
            </span>
            <span
              className={`h-4 w-4 shrink-0 rounded-full border ${
                selected
                  ? "border-[#20ad65] bg-[#20ad65] shadow-[inset_0_0_0_3px_white]"
                  : "border-[#9a9a9a]"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
