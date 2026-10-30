import {
  Store,
  Tag,
  MessageCircle,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigationItems = [
  {
    label: "Home",
    icon: Store,
    path: "/vendors",
  },
  {
    label: "Offers",
    icon: Tag,
    path: "/offers",
  },
  {
    label: "Chat",
    icon: MessageCircle,
    path: "/chat",
  },
  {
    label: "Marketplace",
    icon: ShoppingBag,
    path: "/marketplace",
  },
  {
    label: "Cart",
    icon: ShoppingCart,
    path: "/cart",
  },
];

export default function BottomNavigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/15 bg-[#085E55] backdrop-blur lg:hidden">
      <div className="mx-auto flex h-18 max-w-3xl items-center justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 rounded-xl flex-col items-center gap-1 py-2 text-xs font-medium transition ${isActive ? "bg-[#F7D118] text-[#055744]" : "text-white hover:bg-white/10"}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={21} strokeWidth={isActive ? 2.5 : 2} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
