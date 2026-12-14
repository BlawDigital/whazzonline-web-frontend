import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bell, Menu, Search, ShoppingBag, ShoppingCart, X, UserRound } from "lucide-react";

import vendorIcon from "../../assets/images/vendor.png";
import cart from "../../assets/images/cart.png";
import chat from "../../assets/images/chat.png";
import offer from "../../assets/images/offer.png";
import marketPlace from "../../assets/images/market.png";
import notificationBell from "../../assets/images/bell.svg";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { BrandLogo } from "../branding/BrandLogo";
import { MediaImage } from "../../shared/media/MediaImage";
import { useNotifications } from "../../features/notifications/useNotifications";
import { skipToken } from "@reduxjs/toolkit/query";
import { isMerchantAccount, useGetMerchantProfileQuery } from "../../features/profile/api/merchantProfileApi";

export function MobileWebHeader({
  searchValue,
  onSearchChange,
  itemCount,
  activityCount,
  user,
  token,
}: {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  itemCount: number;
  activityCount: number;
  user:
    | {
        id?: string;
        avatarUrl?: string | null;
        firstName?: string | null;
        role?: string;
        registrationType?: string;
      }
    | undefined;
  token?: string | null;
}) {
  const location = useLocation(),
    navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const [menuPath, setMenuPath] = useState<string>();
  const open = menuPath === location.pathname;
  const dialog = useRef<HTMLDialogElement>(null);
  const { feed: data } = useNotifications(token || "", "all", 5);
  const merchant = isMerchantAccount(user);
  const { currentData: storeProfile } = useGetMerchantProfileQuery(merchant && user?.id && token ? user.id : skipToken);
  useEffect(() => {
    const node = dialog.current;
    if (open && !node?.open) node?.showModal();
    if (!open && node?.open) node.close();
    return () => node?.close();
  }, [open]);
  const links = [
    { label: "Home", to: "/vendors", count: 0 },
    { label: "Offers", to: merchant ? "/seller/offers" : "/offers", count: 0 },
    { label: "Chats & Orders", to: "/chat", count: activityCount },
    { label: "Marketplace", to: "/marketplace", count: 0 },
    {
      label: "Notifications",
      to: "/notifications",
      count: data?.unreadCount ?? 0,
    },
    ...(merchant
      ? [
          { label: "Your Shop", to: "/seller/shop", count: 0 },
          { label: "Your profile", to: "/profile", count: 0 },
        ]
      : [{ label: "Your profile", to: "/profile", count: 0 }]),
  ];
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!onSearchChange)
      navigate(
        `/marketplace${draft.trim() ? `?q=${encodeURIComponent(draft.trim())}` : ""}`,
      );
  }
  return (
    <div className="lg:hidden">
      <div className="flex h-16 items-center gap-2 px-[4.6%]">
        <button
          aria-label="Open navigation"
          aria-expanded={open}
          onClick={() => setMenuPath(location.pathname)}
          className="grid h-10 w-9 place-items-center text-white"
        >
          <Menu size={23} />
        </button>
        <Link
          to="/vendors"
          aria-label="Whazzonline home"
          className="[&_img]:w-[76px]"
        >
          <BrandLogo />
        </Link>
        <Link
          to="/profile"
          aria-label="Your profile"
          className="ml-auto grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-white/15 text-sm font-semibold text-white"
        >
          {merchant ? (
            <MediaImage src={storeProfile?.logoUrl} kind="vendor" alt="" className="h-full w-full object-cover" />
          ) : user?.avatarUrl ? (
            <MediaImage
              src={user.avatarUrl}
              kind="avatar"
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            user?.firstName?.slice(0, 1) || "W"
          )}
        </Link>
        <Link
          to="/cart"
          aria-label={`Cart, ${itemCount} items`}
          className="relative grid h-10 w-10 place-items-center text-white"
        >
          <ShoppingCart size={27} />
          {itemCount > 0 && (
            <span className="absolute right-0 top-0 rounded-full bg-red-500 px-1 text-[9px]">
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          )}
        </Link>
      </div>
      <form role="search" onSubmit={submit} className="relative mx-[4.6%] pb-4">
        <Search className="absolute left-4 top-3.5 text-[#73808d]" size={18} />
        <input
          aria-label="Search products, store or brands"
          value={searchValue ?? draft}
          onChange={(event) =>
            onSearchChange
              ? onSearchChange(event.target.value)
              : setDraft(event.target.value)
          }
          placeholder="Search products, store or brands"
          className="h-11 w-full rounded-full border border-gray-200 bg-[#fafafa] pl-12 pr-12 text-xs text-gray-800 outline-green-400"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-2 top-1 grid h-9 w-9 place-items-center rounded-full text-[#085e55]"
        >
          <Search size={16} />
        </button>
      </form>
      <dialog
        ref={dialog}
        onCancel={() => setMenuPath(undefined)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setMenuPath(undefined);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-[min(85vw,340px)] max-w-none border-0 bg-[#085E55] p-5 text-white shadow-xl backdrop:bg-black/40"
      >
        <div className="mb-7 flex items-center justify-between">
          <BrandLogo />
          <button
            onClick={() => setMenuPath(undefined)}
            aria-label="Close navigation"
            className="grid h-10 w-10 place-items-center"
          >
            <X size={22} />
          </button>
        </div>
        <nav aria-label="Mobile navigation" className="space-y-2">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuPath(undefined)}
              aria-current={
                location.pathname.startsWith(link.to) ? "page" : undefined
              }
              className="flex min-h-12 items-center justify-between rounded-xl px-4 text-sm text-white hover:bg-white/10 aria-[current=page]:bg-[#F7D118] aria-[current=page]:text-[#055744]"
            >
              <span className="flex items-center gap-3">
                {link.to === "/vendors" ? (
                  <img
                    src={vendorIcon}
                    alt=""
                    className="w-[19px] h-[19px] object-contain brightness-0 invert"
                  />
                ) : link.to === "/cart" ? (
                  <img
                    src={cart}
                    alt=""
                    className="w-[19px] h-[19px] object-contain brightness-0 invert "
                  />
                ) : link.label === "Offers" ? (
                  <img
                    src={offer}
                    alt=""
                    className="w-[19px] h-[19px] object-contain brightness-0 invert"
                  />
                ) : link.to === "/chat" ? (
                  <img
                    src={chat}
                    alt=""
                    className="w-[19px] h-[19px] object-contain brightness-0 invert"
                  />
                ) : link.to === "/marketplace" ? (
                  <img
                    src={marketPlace}
                    alt=""
                    className="w-[19px] h-[19px] object-contain brightness-0 invert"
                  />
                ) : link.to === "/notifications" ? (
                  <img
                    src={notificationBell}
                    alt=""
                    className="w-[19px] h-[19px] object-contain brightness-0 invert"
                  />
                ) : link.label === "Your Shop" ? (
                  <ShoppingBag size={19} />
                ) : (
                  <UserRound size={19} />
                )}

                <span>{link.label}</span>
              </span>
              {link.count > 0 && (
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs text-white">
                  {link.count > 99 ? "99+" : link.count}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <Link
          to="/notifications"
          onClick={() => setMenuPath(undefined)}
          className="mt-7 flex items-center gap-2 border-t border-white/15 pt-5 text-sm text-white/80"
        >
          <Bell size={18} /> View all notifications
        </Link>
      </dialog>
    </div>
  );
}
