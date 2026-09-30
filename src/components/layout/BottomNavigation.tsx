import { Store, Tag, MessageCircle, ShoppingBag, ShoppingCart} from "lucide-react";
import { NavLink } from "react-router-dom";

const navigationItems = [
    {
        label: "Vendors",
        icon: Store,
        path: "/vendors",
    },
    {
        label: "Offers",
        icon: Tag,
        path: "/offers"
    },
    {
        label: "Chat",
        icon: MessageCircle,
        path: "/chats"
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
        <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur lg:hidden">
            <div className="mx-auto flex h-18 max-w-3xl items-center justify-around px-4">
                {navigationItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.label}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex minw-16 flex-col items-center gap-1 py-2 text-xs font-medium transition ${isActive ? "text-green-600" : "text-gray-500 hover:text-gray-900"}`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon
                                        size={21}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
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
