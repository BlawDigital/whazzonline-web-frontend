import { BadgeCheck, Ellipsis, MapPin, Plus, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import { MerchantStoryControl } from "../../../merchants/WhazzStories";
import { FeaturedProductPanel } from "./FeaturedProductPanel";
import { StoreImagesEditor } from "./StoreImagesEditor";
import { assetUrl, type Storefront } from "../../api/sellerApi";
import { useEffect, useId, useRef, useState } from "react";
import { profileMenuPosition } from "./profileMenuPosition";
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
          onSaved={onSaved}
          onClose={() => setEditingPhotos(false)}
        />
      )}
      <section
        className="seller-store-hero h-[310px] rounded-[18px] relative [background-size:cover] [background-position:center] [background-color:#f4f4f4] overflow-hidden max-[800px]:h-auto max-[800px]:min-h-[370px] max-[800px]:pt-[152px] max-[800px]:[&_.merchant-story-control]:w-[112px] max-[800px]:[&_.merchant-story-control]:h-[112px] max-[800px]:[&_.merchant-story-control]:top-[20px] max-[800px]:[&_.merchant-story-control]:left-[18px]"
        style={
          profile.bannerUrl
            ? { backgroundImage: `url(${assetUrl(profile.bannerUrl)})` }
            : undefined
        }
      >
        <MerchantStoryControl
          merchantId={profile.userId}
          mode={storyMode}
          onModeChange={setStoryMode}
        />
        <div className="seller-hero-bottom absolute bottom-[0] w-[100%] [background:#ffffffdf] min-h-[170px] flex items-end justify-between [padding:48px_18px_28px] gap-[20px] [&_h1]:flex [&_h1]:gap-[7px] [&_h1]:items-center [&_h1]:text-[20px] [&_h1]:font-medium [&_p]:text-[12px] [&_p]:leading-[1.9] [&_p]:max-w-[700px] max-[800px]:relative max-[800px]:min-h-0 max-[800px]:flex-col max-[800px]:items-start max-[800px]:pt-[20px] max-[800px]:gap-[10px]">
          <div className="min-w-0 max-w-full">
            <h1>
              {profile.storeName}{" "}
              {profile.reviewStatus === "APPROVED" && (
                <BadgeCheck color="#0095ff" size={22} />
              )}
            </h1>
            <p className="line-clamp-3">{profile.description}</p>
            <p className="muted flex flex-wrap items-center gap-1 [color:#818181]">
              {profile.category} · <MapPin size={15} /> {profile.city},{" "}
              {profile.state}
            </p>
            <div className="store-stats flex gap-[8px] [color:#22b162] text-[12px] mt-[4px] [&_span]:rounded-[999px] [&_span]:[background:#22b1620c] [&_span]:[padding:3px_8px]">
              <span style={{ color: "#dc2626", backgroundColor: "#fef2f2" }}>
                {store.products
                  .reduce((sum, product) => sum + (product.likeCount ?? 0), 0)
                  .toLocaleString()}{" "}
                loves
              </span>
              <span style={{ color: "#008eff", backgroundColor: "#eff6ff" }}>
                {(
                  profile.trusteeCount ??
                  profile.trustReviewCount ??
                  0
                ).toLocaleString()}{" "}
                Trustees
              </span>
            </div>
          </div>
          <div className="seller-hero-actions flex gap-2.5 [margin:0_6%_12px_0] shrink-0 [&_.seller-button]:min-h-[36px] [&_.seller-button]:[padding:7px_17px] [&_.seller-button]:text-[12px] max-[800px]:m-[0]">
            {/* <Link
              className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
              to="/seller/products/new"
            >
              <Plus size={20} />
              Add product
            </Link> */}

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
              <Link
                to="/seller/products/add-photos"
                className="rounded-lg text-sm font-medium hover:bg-gray-100"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: "8px",
                  boxSizing: "border-box",
                  width: "100%",
                  margin: 0,
                  padding: "10px 12px",
                  textAlign: "left",
                  textIndent: 0,
                }}
              >
                <Plus size={18} className="shrink-0" />
                <span>Add product</span>
              </Link>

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
                      const url = `${window.location.origin}/vendors/${profile.userId}`;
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
      </section>
      {message && (
        <p
          role="status"
          className="store-share-message [color:#687181] text-[12px] mt-[12px]"
        >
          {message}
        </p>
      )}
    </>
  );
}
