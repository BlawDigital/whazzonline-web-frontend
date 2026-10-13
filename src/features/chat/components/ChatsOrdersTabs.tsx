import { Link } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../api/auth.api";
import { isSeller } from "../../seller/api/sellerApi";
export function ChatsOrdersTabs({ active }: { active: "chats" | "orders" }) {
  const { data } = useGetCurrentUserQuery();
  const user = data?.user ?? data;
  return (
    <nav
      aria-label="Chats and Orders"
      className="mb-7 flex gap-8 border-b border-gray-200"
    >
      {[
        { id: "chats", label: "Chats", path: "/chat" },
        {
          id: "orders",
          label: "Orders",
          path: isSeller(user) ? "/seller/orders" : "/orders",
        },
      ].map((tab) => (
        <Link
          key={tab.id}
          to={tab.path}
          aria-current={active === tab.id ? "page" : undefined}
          className={`border-b-2 px-3 py-3 text-base font-semibold ${active === tab.id ? "border-[#22b162] text-[#22b162]" : "border-transparent text-gray-500 hover:text-gray-900"}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
