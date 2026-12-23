import {
  BadgeCheck,
  Camera,
  Ellipsis,
  MapPin,
  Plus,
  Share2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { MerchantStoryControl } from "../../../merchants/WhazzStories";
import { FeaturedProductPanel } from "./FeaturedProductPanel";
import { StoreImagesEditor } from "./StoreImagesEditor";
import { assetUrl, sellerRequest } from "../../api/sellerApi";
import type { StoreProfile, Storefront } from "../../api/sellerApi";
import type { FormEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { profileMenuPosition } from "./profileMenuPosition";
import { shareUrl } from "../../../../shared/sharing/shareUrl";
export function StoreHero({
  store,
  token,
  onSaved,
  onAbout,
}: {
  store: Storefront;
  token: string;
  onSaved: () => void;
  onAbout: () => void;
}) {
  const profile = store.profile;
  const [message, setMessage] = useState("");
  const [editingPhotos, setEditingPhotos] = useState(false);
  const [editingStoreName, setEditingStoreName] = useState(false);
  const [storeNameDraft, setStoreNameDraft] = useState(profile.storeName);
  const [savingStoreName, setSavingStoreName] = useState(false);
  const [storeNameError, setStoreNameError] = useState("");
  const [storyMode, setStoryMode] = useState<
    "create" | "manage" | "view" | null
  >(null);
  const menuId = useId();
  const menu = useRef<HTMLElement>(null);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 16,
    width: 240,
    maxHeight: 320,
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const saveStoreName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const storeName = storeNameDraft.trim();
    if (storeName.length < 3 || storeName.length > 32) {
      setStoreNameError("Enter a business name between 3 and 32 characters.");
      return;
    }
    setSavingStoreName(true);
    setStoreNameError("");
    try {
      await sellerRequest<StoreProfile>(
        `/vendors/${profile.userId}/storefront`,
        token,
        "PATCH",
        { storeName },
      );
      setEditingStoreName(false);
      onSaved();
    } catch (cause) {
      setStoreNameError(
        cause instanceof Error
          ? cause.message
          : "Unable to update your business name.",
      );
    } finally {
      setSavingStoreName(false);
    }
  };
  useEffect(() => {
    const close = (event: Event) => {
      // Scrolling the menu itself must keep lower menu actions reachable.
      if (event.target instanceof Node && menu.current?.contains(event.target))
        return;
      if (menu.current?.matches(":popover-open")) menu.current.hidePopover();
    };
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, []);
  return (
    <>
      {editingPhotos && (
        <StoreImagesEditor
          userId={profile.userId}
          token={token}
          logoUrl={profile.logoUrl}
          bannerUrl={profile.bannerUrl}
          onSaved={onSaved}
          onClose={() => setEditingPhotos(false)}
        />
      )}
      <section className="seller-store-hero min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div
          className="relative h-36 bg-[#eef4f0] bg-cover bg-center sm:h-44"
          style={
            profile.bannerUrl
              ? { backgroundImage: `url(${assetUrl(profile.bannerUrl)})` }
              : undefined
          }
        >
          <button
            type="button"
            onClick={() => setEditingPhotos(true)}
            className="absolute right-3 top-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-medium text-[#085e55] shadow-sm hover:bg-white sm:right-5 sm:top-5"
          >
            <Camera size={16} />
            Edit Cover Photo
          </button>
        </div>
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="relative z-10 -mt-14 shrink-0 self-start rounded-full bg-white p-1">
              <MerchantStoryControl
                inline
                merchantId={profile.userId}
                mode={storyMode}
                onModeChange={setStoryMode}
              />
            </div>
            <div className="seller-hero-actions flex min-w-0 flex-wrap items-center gap-2.5">
              <Link
                className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
                to="/seller/products/add-photos"
              >
                <Plus size={20} />
                Add product
              </Link>

              <button
                className="merchant-profile-menu-toggle grid place-items-center w-[42px] h-[42px] rounded-[50%] [background:#085e55] [color:white]"
                aria-label="Merchant profile options"
                aria-controls={menuId}
                aria-expanded={menuOpen}
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const viewport = window.visualViewport;
                  setMenuPosition(
                    profileMenuPosition(rect, {
                      width: viewport?.width ?? window.innerWidth,
                      height: viewport?.height ?? window.innerHeight,
                      left: viewport?.offsetLeft,
                      top: viewport?.offsetTop,
                    }),
                  );
                }}
                popoverTarget={menuId}
              >
                <Ellipsis size={24} />
              </button>
              <nav
                ref={menu}
                style={menuPosition}
                id={menuId}
                popover="auto"
                onToggle={(event) =>
                  setMenuOpen(event.currentTarget.matches(":popover-open"))
                }
                className="merchant-profile-menu fixed inset-auto m-0 max-h-[min(320px,calc(100dvh-32px))] w-[min(240px,calc(100vw-32px))] overflow-auto rounded-xl border border-gray-200 bg-white p-2 text-[#242424] shadow-xl [&:popover-open]:grid [&_a]:block [&_a]:w-full [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-2.5 [&_a]:text-left [&_a]:text-sm [&_button]:block [&_button]:w-full [&_button]:rounded-lg [&_button]:px-3 [&_button]:py-2.5 [&_button]:text-left [&_button]:text-sm [&_a:hover]:bg-gray-100 [&_button:hover]:bg-gray-100"
                aria-label="Merchant profile options"
              >
                <Link to="/profile">Profile & settings</Link>
                <button
                  popoverTarget={menuId}
                  popoverTargetAction="hide"
                  onClick={() => setEditingPhotos(true)}
                >
                  Edit profile photo & cover banner
                </button>
                <Link to="/subscription">Subscription & billing</Link>
                <Link to="/merchant/payments">Payment account</Link>
                <button
                  popoverTarget={menuId}
                  popoverTargetAction="hide"
                  onClick={onAbout}
                >
                  Store details
                </button>
                <button
                  popoverTarget={menuId}
                  popoverTargetAction="hide"
                  onClick={() => {
                    setStoreNameDraft(profile.storeName);
                    setStoreNameError("");
                    setEditingStoreName(true);
                  }}
                >
                  Edit business name
                </button>
                <button
                  popoverTarget={menuId}
                  popoverTargetAction="hide"
                  onClick={() => setStoryMode("manage")}
                >
                  Manage Stories
                </button>
                <FeaturedProductPanel
                  store={store}
                  token={token}
                  onSaved={onSaved}
                  compact
                />
                <button
                  className="merchant-profile-share"
                  onClick={() => {
                    void (async () => {
                      try {
                        const url = shareUrl(`/vendors/${profile.userId}`);
                        if (navigator.share)
                          await navigator.share({
                            title: profile.storeName,
                            url,
                          });
                        else {
                          await navigator.clipboard.writeText(url);
                          setMessage("Store link copied.");
                        }
                      } catch {
                        setMessage(
                          "Unable to share. Please copy the store URL from the terms screen.",
                        );
                      }
                    })();
                  }}
                >
                  <span
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Share2 size={18} className="shrink-0" />
                    <span>Share</span>
                  </span>
                </button>
                <Link to="/seller/support">Merchant support</Link>
              </nav>
            </div>
          </div>
          <div className="seller-hero-bottom mt-5 min-w-0 space-y-2">
            <h1 className="flex min-w-0 items-start gap-2 text-xl font-semibold leading-7 text-[#243b31] sm:text-2xl sm:leading-8">
              <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                {profile.storeName}
              </span>
              {profile.reviewStatus === "APPROVED" && (
                <BadgeCheck
                  size={22}
                  className="mt-1 shrink-0 text-[#0095ff]"
                />
              )}
            </h1>
            <p className="max-w-3xl break-words text-sm leading-6 text-gray-600">
              {profile.description}
            </p>
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-5 text-gray-500">
              <span>{profile.category}</span>
              <span aria-hidden="true">·</span>
              <MapPin size={14} className="shrink-0" />
              <span>
                {profile.city}, {profile.state}
              </span>
            </p>
            <div className="store-stats flex flex-wrap gap-2 pt-1 text-xs">
              <span className="rounded-full bg-red-50 px-2.5 py-1 text-red-600">
                {store.products
                  .reduce((sum, product) => sum + (product.likeCount ?? 0), 0)
                  .toLocaleString()}{" "}
                loves
              </span>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[#008eff]">
                {(
                  profile.trusteeCount ??
                  profile.trustReviewCount ??
                  0
                ).toLocaleString()}{" "}
                Trustees
              </span>
            </div>
          </div>
        </div>
      </section>
      {message && (
        <p
          role="status"
          className="store-share-message [color:#687181] text-[12px] mt-[12px]"
        >
          {message}
        </p>
      )}
      {editingStoreName && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !savingStoreName)
              setEditingStoreName(false);
          }}
        >
          <form
            aria-labelledby="edit-store-name-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onSubmit={(event) => void saveStoreName(event)}
            role="dialog"
          >
            <h2 className="text-lg font-semibold text-[#242424]" id="edit-store-name-title">
              Edit business name
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Use the name customers know
            </p>
            <label className="mt-5 block text-sm text-[#242424]">
              Business name
              <input
                autoFocus
                className="mt-2 min-h-12 w-full rounded-lg border border-gray-200 px-3"
                maxLength={32}
                minLength={3}
                onChange={(event) => setStoreNameDraft(event.target.value)}
                value={storeNameDraft}
              />
            </label>
            {storeNameError && (
              <p className="mt-2 text-sm text-[#b42318]" role="alert">
                {storeNameError}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-3">
              <button
                className="rounded-full px-4 py-2 text-sm text-gray-600"
                disabled={savingStoreName}
                onClick={() => setEditingStoreName(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-full bg-[#085e55] px-5 py-2 text-sm text-white disabled:opacity-50"
                disabled={
                  savingStoreName ||
                  storeNameDraft.trim().length < 3 ||
                  storeNameDraft.trim().length > 32
                }
                type="submit"
              >
                {savingStoreName ? "Saving…" : "Save name"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
