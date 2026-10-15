export const SITE_TITLE = "Whazzonline — Every side of commerce";
export const SITE_DESCRIPTION =
  "Discover products from Nigerian vendors, shop offers, and grow your business on Whazzonline.";

export function getPageMetadata(pathname: string) {
  const privatePage =
    /^\/(auth|onboarding|profile|seller|checkout|cart|chat|orders|sell|referrals|subscription|ref|invoices|merchant)(\/|$)/.test(
      pathname,
    );
  const productPage =
    /^\/vendors\/[^/]+\/products\/[^/]+$/.test(pathname) ||
    pathname.startsWith("/marketplace/product/");
  const label = productPage
    ? "Product details"
    : pathname.startsWith("/vendors/")
      ? "Vendor store"
      : (
          {
            "/vendors": "Vendors",
            "/marketplace": "Marketplace",
            "/offers": "Offers",
            "/cart": "Your cart",
            "/chat": "Chats & Orders",
            "/orders": "Your orders",
            "/profile": "Your profile",
            "/referrals": "Referrals",
            "/referrals/status": "Referral status details",
            "/referrals/rewards": "Reward history",
            "/referrals/rules": "Programme rules",
            "/subscription": "Merchant subscription",
            "/auth/login": "Sign in",
            "/auth/register": "Create an account",
            "/seller/shop": "My products",
            "/seller/offers": "Manage offers",
            "/seller/orders": "Your orders",
            "/seller/notifications": "Notifications",
            "/seller/setup": "Set up your store",
          } as Record<string, string>
        )[pathname];
  const descriptions: Record<string, string> = {
    "/vendors":
      "Find Nigerian vendors and explore their stores, products, reviews, and offers on Whazzonline.",
    "/marketplace":
      "Explore products across the Whazzonline marketplace and discover your next purchase.",
    "/offers":
      "Browse current product offers and promotions from vendors on Whazzonline.",
  };
  return {
    title: label ? `${label} | Whazzonline` : SITE_TITLE,
    description: descriptions[pathname] || SITE_DESCRIPTION,
    robots: privatePage ? "noindex, nofollow" : "index, follow",
  };
}
