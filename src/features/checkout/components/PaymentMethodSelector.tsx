import { Building2, CreditCard, WalletCards } from "lucide-react";

import type { PaymentMethod } from "../types/checkout";

const methods: Array<{
  id: PaymentMethod;
  label: string;
  icon: typeof CreditCard;
}> = [
  { id: "wallet", label: "Wallet", icon: WalletCards },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "bank", label: "Bank transfer", icon: Building2 },
  { id: "bnpl", label: "BNPL", icon: CreditCard },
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
            onClick={() => onChange(method.id)}
            className={`flex h-12 items-center gap-3 rounded-lg border px-4 text-sm transition ${selected ? "border-[#20ad65] bg-[#e9f8f0] text-[#15884e]" : "border-[#efefef] bg-[#fafafa] text-[#444] hover:border-[#cfcfcf]"}`}
          >
            <Icon size={15} />
            <span>{method.label}</span>
            <span
              className={`ml-auto h-4 w-4 rounded-full border ${selected ? "border-[#20ad65] bg-[#20ad65] shadow-[inset_0_0_0_3px_white]" : "border-[#9a9a9a]"}`}
            />
          </button>
        );
      })}
    </div>
  );
}
