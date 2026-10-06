import { SellerHeader } from "../../features/seller/components/layout/SellerHeader";
import { isSeller } from "../../features/seller/api/sellerApi";
import {
  MessageCircle,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import profileImage from "../../assets/images/avatar.png";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { BrandLogo } from "../branding/BrandLogo";
import { MediaImage } from "../../shared/media/MediaImage";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { useCart } from "../../context/CartContext";
interface AppHeaderProps {
  title?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}
export default function AppHeader({
  title,
  searchValue,
  onSearchChange,
}: AppHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { itemCount } = useCart();

  const { data: currentUser, isLoading: isLoadingUser } =
    useGetCurrentUserQuery();
  const user = currentUser?.user ?? currentUser;
  const accountName =
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "User";
  const accountType =
    user?.registrationType === "BUYER" || user?.role === "CUSTOMER"
      ? "Buyer"
      : user?.role
        ? String(user.role).toLowerCase().replace(/_/g, " ")
        : "Buyer";

  const navigation = [
    {
      label:
        (currentUser?.user ?? currentUser)?.registrationType === "SELLER" ||
        (currentUser?.user ?? currentUser)?.registrationType === "BUSINESS"
          ? "Shop"
          : "Vendors",
      path:
        (currentUser?.user ?? currentUser)?.registrationType === "SELLER" ||
        (currentUser?.user ?? currentUser)?.registrationType === "BUSINESS"
          ? "/seller/shop"
          : "/vendors",
      icon: Store,
    },
    {
      label: "Offers",
      path: "/offers",
      icon: Tag,
    },
    {
      label: "Chat",
      path: "/chat",
      icon: MessageCircle,
    },
    {
      label: "Marketplace",
      path: "/marketplace",
      icon: ShoppingBag,
    },
    {
      label: "Cart",
      path: "/cart",
      icon: ShoppingCart,
    },
  ];

  if (isSeller(currentUser?.user ?? currentUser)) return <SellerHeader />;
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-[#085E55]">
      <div className="mx-auto flex min-h-20 w-full max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:gap-x-5 sm:px-6 lg:gap-x-5 lg:px-8">
        {/* Logo */}
        <button
          type="button"
          onClick={() => navigate("/vendors")}
          className="shrink-0"
          aria-label="WhazzOnline"
        >
          <BrandLogo />
        </button>

        {title && (
          <div className="hidden shrink-0 2xl:block">
            <h1 className="text-lg font-semibold text-white">{title}</h1>
          </div>
        )}

        {/* Search */}
        <div className="relative min-w-0 flex-1 lg:order-last lg:basis-full 2xl:order-none 2xl:basis-0">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 sm:h-5 sm:w-5" />

          <input
            type="search"
            value={searchValue}
            onChange={
              onSearchChange
                ? (event) => onSearchChange(event.target.value)
                : undefined
            }
            placeholder="Search vendor by name, category, or location..."
            className="h-10 w-full rounded-full bg-gray-100 pl-10 pr-4 text-xs text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-gray-200 sm:h-11 sm:pl-12 sm:text-sm"
          />
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Desktop navigation"
          className="ml-auto hidden min-w-0 flex-1 items-center justify-end gap-1 lg:flex xl:gap-3 2xl:flex-none"
        >
          {navigation.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-[#055744]"
                    : "text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="relative">
                  <Icon className="h-4 w-4" />

                  {item.path === "/cart" && itemCount > 0 && (
                    <span className="absolute -right-2.5 -top-2.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#27AE60] px-0.5 text-[9px] font-bold leading-none text-white">
                      {itemCount > 99 ? "99+" : itemCount}
                    </span>
                  )}
                </span>

                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Profile */}
        <button
          type="button"
          onClick={() => navigate("/profile")}
          aria-label={`Your profile, ${accountName}, ${accountType}`}
          className="flex max-w-[240px] shrink-0 items-center gap-2 rounded-2xl py-1 pl-1 pr-2 transition hover:bg-white/10"
        >
          <MediaImage
            src={
              currentUser?.user?.avatarUrl ||
              currentUser?.avatarUrl ||
              profileImage
            }
            kind="avatar"
            alt={
              currentUser?.user?.fullName || currentUser?.fullName || "Profile"
            }
            className="h-9 w-9 shrink-0 rounded-full object-cover sm:h-10 sm:w-10"
          />

          <div className="hidden min-w-0 max-w-[180px] whitespace-normal text-left md:block">
            <p className="break-words text-sm font-semibold leading-tight text-white">
              {isLoadingUser ? (
                <LoadingSkeleton variant="inline" label="Loading account" />
              ) : (
                accountName
              )}
            </p>

            <p className="mt-0.5 break-words text-xs capitalize leading-tight text-white/80">
              {accountType}
            </p>
          </div>
        </button>
      </div>

      {/* Mobile Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex gap-5 overflow-x-auto border-t border-gray-200 bg-white px-4 py-2 lg:hidden scrollbar-none"
      >
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = location.pathname.startsWith(item.path);

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              aria-label={
                item.path === "/cart" && itemCount > 0
                  ? `Cart, ${itemCount} items`
                  : item.label
              }
              className={`flex shrink-0 items-center gap-1.5 text-xs transition ${
                active
                  ? "font-semibold text-[#055744]"
                  : "text-gray-600 hover:text-[#055744]"
              }`}
            >
              <span className="relative">
                <Icon size={14} />

                {item.path === "/cart" && itemCount > 0 && (
                  <span className="absolute -right-2 -top-2 grid min-h-3.5 min-w-3.5 place-items-center rounded-full bg-[#27AE60] px-0.5 text-[8px] font-bold leading-none text-white">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </span>

              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
