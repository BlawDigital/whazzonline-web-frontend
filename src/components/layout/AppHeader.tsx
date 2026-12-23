import { isSeller } from "../../features/seller/api/sellerApi";
import { MobileWebHeader } from "./MobileWebHeader";
import { Search, X } from "lucide-react";
import vendorIcon from "../../assets/images/vendor.png";
import cart from "../../assets/images/cart.png";
import chat from "../../assets/images/chat.png";
import offer from "../../assets/images/offer.png";
// import notificationBell from "../../assets/images/bell.svg";
import marketPlace from "../../assets/images/market.png";

import { useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import profileImage from "../../assets/images/avatar.png";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { skipToken } from "@reduxjs/toolkit/query";
import { isMerchantAccount, useGetMerchantProfileQuery } from "../../features/profile/api/merchantProfileApi";
import { BrandLogo } from "../branding/BrandLogo";
import { MediaImage } from "../../shared/media/MediaImage";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { useCart } from "../../context/CartContext";
import { useAppSelector } from "../../app/hooks";
import { useGetActivityQuery } from "../../api/messaging.api";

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
  const [searchPath, setSearchPath] = useState<string>();
  const [searchDraft, setSearchDraft] = useState("");
  const searchOpen = searchPath === location.pathname;
  const searchToggle = useRef<HTMLButtonElement>(null);
  function closeSearch() {
    setSearchPath(undefined);
    requestAnimationFrame(() => searchToggle.current?.focus());
  }
  const { itemCount } = useCart();
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data: activity } = useGetActivityQuery(undefined, {
    skip: !token,
    pollingInterval: 10000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    skipPollingIfUnfocused: true,
  });
  const activityCount =
    (activity?.unreadChats ?? 0) + (activity?.pendingOrders ?? 0);
  const { data: currentUser, isLoading: isLoadingUser } =
    useGetCurrentUserQuery(undefined, { skip: !token });
  const user = currentUser?.user ?? currentUser;
  const merchant = isMerchantAccount(user);
  const { currentData: storeProfile } = useGetMerchantProfileQuery(merchant && user?.id && token ? user.id : skipToken);
  const accountName = merchant
    ? storeProfile?.storeName?.trim() || user?.merchantStoreName?.trim() || "Your store"
    : user?.fullName ||
      [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
      (token ? "User" : "Guest");
  const accountType = merchant
    ? "Merchant"
    : user?.registrationType === "BUYER" || user?.role === "CUSTOMER"
      ? "Buyer"
      : user?.role
        ? String(user.role).toLowerCase().replace(/_/g, " ")
        : "Buyer";
  const navigation = [
    {
      label: "Home",
      path: "/vendors",
      icon: vendorIcon,
    },
    {
      label: "Offers",
      path: isSeller(user) ? "/seller/offers" : "/offers",
      icon: offer,
    },
    {
      label: "Chats & Orders",
      path: "/chat",
      icon: chat,
    },
    {
      label: "Marketplace",
      path: "/marketplace",
      icon: marketPlace,
    },
    // { label: "Notification", path: "/notifications", icon: notificationBell },
    {
      label: "Cart",
      path: "/cart",
      icon: cart,
    },
  ];
  const merchantProfileActive =
    isSeller(user) &&
    (location.pathname === "/seller/shop" ||
      location.pathname.startsWith("/seller/products"));
  const navigationActive = (path: string) =>
    location.pathname.startsWith(path) ||
    (path === "/chat" &&
      (location.pathname.startsWith("/seller/orders") ||
        location.pathname.startsWith("/orders")));

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = (searchValue ?? searchDraft).trim();

    navigate(query ? `/vendors?q=${encodeURIComponent(query)}` : "/vendors");

    setSearchPath(undefined);
  };
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-[#085E55]">
      <MobileWebHeader
        searchValue={searchValue}
        onSearchChange={onSearchChange}
        itemCount={itemCount}
        activityCount={activityCount}
        user={user}
        token={token}
      />
      <div className="mx-auto hidden min-h-20 w-full max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 sm:gap-x-5 sm:px-6 lg:flex lg:flex-nowrap lg:gap-x-3 lg:px-4 xl:gap-x-4 xl:px-6 2xl:gap-x-5 2xl:px-8">
        {/* Logo */}
        <button
          type="button"
          onClick={() => navigate("/vendors")}
          className="shrink-0"
          aria-label="WhazzOnline"
        >
          <BrandLogo />
        </button>

        {title && !searchOpen && (
          // <div className="hidden shrink-0 2xl:block">
          //   <h1 className="text-lg font-semibold text-white">{title}</h1>
          // </div>
          <form
            role="search"
            onSubmit={submitSearch}
            className="origin-right relative min-w-0 flex-1 motion-safe:transition-all motion-safe:duration-200"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeSearch();
              }
            }}
          ></form>
        )}

        {/* Search */}
        {searchOpen ? (
          <div
            className="origin-right motion-safe:transition-all motion-safe:duration-200 relative min-w-0 flex-1"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeSearch();
              }
            }}
          >
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 sm:h-5 sm:w-5" />

            <input
              id="header-search"
              autoFocus
              aria-label="Search vendor by name, category, or location"
              type="search"
              value={searchValue ?? searchDraft}
              onChange={(event) => {
                if (onSearchChange) onSearchChange(event.target.value);
                else setSearchDraft(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !onSearchChange) {
                  event.preventDefault();
                  navigate(
                    `/vendors?q=${encodeURIComponent(searchDraft.trim())}`,
                  );
                  closeSearch();
                }
              }}
              placeholder="Search vendor by name, category, or location..."
              className="h-10 w-full rounded-full bg-gray-100 pl-10 pr-12 text-xs text-gray-900 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-gray-200 sm:h-11 sm:pl-12 sm:text-sm"
            />
            <button
              type="button"
              aria-label="Close search"
              onClick={closeSearch}
              className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-gray-600 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-[#27AE60]"
            >
              <X size={19} />
            </button>
          </div>
        ) : (
          <button
            ref={searchToggle}
            type="button"
            aria-label="Open search"
            aria-expanded={false}
            aria-controls="header-search"
            onClick={() => setSearchPath(location.pathname)}
            className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
          >
            <Search size={21} />
          </button>
        )}

        {/* Desktop Navigation */}
        {!searchOpen && (
          <nav
            aria-label="Desktop navigation"
            className="hidden shrink-0 items-center justify-end lg:flex lg:gap-0 xl:gap-1 2xl:gap-3"
          >
            {navigation.map((item) => {
              const isActive = navigationActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-4xl px-2 py-2 text-sm font-medium transition 2xl:px-2.5 ${
                    isActive
                      ? "bg-[#F7D118] text-[#055744]"
                      : "text-white/90 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="relative">
                    <img
                      src={item.icon}
                      alt=""
                      aria-hidden="true"
                      className="h-5 w-5 object-contain brightness-0 invert"
                    />

                    {(item.path === "/cart"
                      ? itemCount
                      : item.path === "/chat"
                        ? activityCount
                        : 0) > 0 && (
                      <span className="absolute -right-2.5 -top-2.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#27AE60] px-0.5 text-[9px] font-bold leading-none text-white">
                        {(item.path === "/cart" ? itemCount : activityCount) >
                        99
                          ? "99+"
                          : item.path === "/cart"
                            ? itemCount
                            : activityCount}
                      </span>
                    )}
                  </span>

                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Profile */}
        {!searchOpen && (
          <button
            type="button"
            onClick={() =>
              navigate(isSeller(user) ? "/seller/shop" : "/profile")
            }
            aria-label={`Your profile, ${accountName}, ${accountType}`}
            aria-current={merchantProfileActive ? "page" : undefined}
            className={`flex max-w-60 shrink-0 items-center gap-3 py-1 pl-4 pr-1 transition hover:bg-white/10 lg:max-w-42.5 xl:max-w-50 2xl:max-w-60 ${isSeller(user) ? `flex-row-reverse border-l-2 ${merchantProfileActive ? "border-[#FFD92F]" : "border-white/15"}` : "rounded-2xl"}`}
          >
            <MediaImage
              src={
                merchant ? storeProfile?.logoUrl : user?.avatarUrl || profileImage
              }
              kind={merchant ? "vendor" : "avatar"}
              alt=""
              className="h-9 w-9 shrink-0 rounded-full object-cover sm:h-10 sm:w-10"
            />

            <div
              className={`hidden min-w-0 max-w-45 whitespace-normal md:block ${isSeller(user) ? "text-right" : "text-left"}`}
            >
              <div className="wrap-break-word text-sm font-semibold leading-tight text-white">
                {isLoadingUser ? (
                  <LoadingSkeleton variant="inline" label="Loading account" />
                ) : (
                  accountName
                )}
              </div>

              <p
                className={`mt-0.5 wrap-break-word text-xs leading-tight text-white/80 ${isSeller(user) ? "uppercase" : "capitalize"}`}
              >
                {accountType}
              </p>
            </div>
          </button>
        )}
      </div>

      {/* Mobile Navigation */}
      <nav aria-label="Main navigation" className="hidden">
        {navigation.map((item) => {
          const active = navigationActive(item.path);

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
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 text-xs transition-colors ${
                active
                  ? "font-semibold text-[#27AE60]"
                  : "text-gray-700 hover:text-[#27AE60]"
              }`}
            >
              <span className="relative">
                <span
                  aria-hidden="true"
                  className={`block h-5 w-5 shrink-0 bg-current transition-colors ${
                    active ? "text-[#27AE60]" : "text-gray-700"
                  }`}
                  style={{
                    maskImage: `url(${item.icon})`,
                    WebkitMaskImage: `url(${item.icon})`,
                    maskRepeat: "no-repeat",
                    WebkitMaskRepeat: "no-repeat",
                    maskPosition: "center",
                    WebkitMaskPosition: "center",
                    maskSize: "contain",
                    WebkitMaskSize: "contain",
                  }}
                />

                {(item.path === "/cart"
                  ? itemCount
                  : item.path === "/chat"
                    ? activityCount
                    : 0) > 0 && (
                  <span className="absolute -right-2 -top-2 grid min-h-3.5 min-w-3.5 place-items-center rounded-full bg-[#27AE60] px-0.5 text-[8px] font-bold leading-none text-white">
                    {(item.path === "/cart" ? itemCount : activityCount) > 99
                      ? "99+"
                      : item.path === "/cart"
                        ? itemCount
                        : activityCount}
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
