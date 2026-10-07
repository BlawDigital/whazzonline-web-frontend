import { Link } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../api/auth.api";
import { isSeller } from "../../seller/api/sellerApi";

export function MerchantProfileTabs({
  active,
}: {
  active: "profile" | "products";
}) {
  const { data } = useGetCurrentUserQuery();
  if (!isSeller(data?.user ?? data)) return null;
  return (
    <nav
      aria-label="Merchant profile sections"
      className="mx-auto flex w-full max-w-[1600px] gap-3 border-b border-gray-200 px-4 py-4 sm:px-8"
    >
      {[
        { id: "profile", label: "Profile", path: "/profile" },
        { id: "products", label: "My products", path: "/seller/shop" },
      ].map((tab) => (
        <Link
          key={tab.id}
          to={tab.path}
          aria-current={active === tab.id ? "page" : undefined}
          className={`rounded-full px-5 py-2 text-sm ${active === tab.id ? "bg-green-50 font-semibold text-green-700" : "bg-gray-100 text-gray-600"}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
