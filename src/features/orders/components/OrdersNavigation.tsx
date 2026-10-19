import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { useGetCartQuery } from "../../../api/commerce.api";
import { useGetCurrentUserQuery } from "../../../api/auth.api";
import { isSeller } from "../../seller/api/sellerApi";
import { ChatsOrdersTabs } from "../../chat/components/ChatsOrdersTabs";
export function OrdersNavigation({ sales = false }: { sales?: boolean }) {
  const { data } = useGetCurrentUserQuery();
  const { data: cart } = useGetCartQuery();
  const seller = isSeller(data?.user ?? data);
  const count = cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;
  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-3">
        <ChatsOrdersTabs active="orders" />
        <Link
          to="/cart"
          className="mt-3 flex items-center gap-2 text-sm text-gray-600"
        >
          <ShoppingCart className="text-[#22b162]" size={20} />
          Cart
          {count > 0 && (
            <span className="rounded-full bg-red-500 px-1.5 text-xs text-white">
              {count}
            </span>
          )}
        </Link>
      </div>
      <nav
        aria-label="Order type"
        className="mb-8 flex gap-5 overflow-x-auto border-b border-gray-200 whitespace-nowrap"
      >
        {seller && (
          <Link
            to="/seller/orders"
            aria-current={sales ? "page" : undefined}
            className={`shrink-0 border-b px-4 pb-4 text-sm ${sales ? "border-[#22b162] font-semibold text-[#22b162]" : "border-transparent text-gray-600"}`}
          >
            Sales Orders
          </Link>
        )}
        <Link
          to="/orders"
          aria-current={!sales ? "page" : undefined}
          className={`shrink-0 border-b px-4 pb-4 text-sm ${!sales ? "border-[#22b162] font-semibold text-[#22b162]" : "border-transparent text-gray-600"}`}
        >
          My Purchases
        </Link>
      </nav>
    </>
  );
}
