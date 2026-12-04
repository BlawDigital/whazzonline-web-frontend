export const SITE_TITLE = "Whazzonline — Every side of commerce";
export const SITE_DESCRIPTION =
  "Discover products from Nigerian vendors, shop offers, and grow your business on Whazzonline.";

export function getPageMetadata(pathname: string) {
  const privatePage =
    /^\/(auth|onboarding|profile|seller|checkout|cart|chat|orders|referrals|subscription|ref|invoices|merchant)(\/|$)/.test(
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
            "/sell": "Sell on Whazzonline",
            "/business": "Whazzonline for Business",
            "/brand-protection": "Brand Protection",
            "/about": "About Us",
            "/careers": "Careers",
            "/sustainability": "Sustainability",
            "/contact": "Contact Whazzonline",
            "/privacy-policy": "Privacy Policy",
            "/terms-of-service": "Terms of Service",
            "/cookie-policy": "Cookie Policy",
            "/vendor-terms": "Vendor Terms and Conditions",
            "/shipping-returns": "Shipping, Returns and Cancellations",
            "/support": "Support Center",
            "/faqs/question": "Frequently Asked Questions",
            "/payment-methods": "Payment Methods",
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
    "/sell":
      "Learn how to open a vendor account, set up your store and start listing products on Whazzonline.",
    "/business":
      "Explore Whazzonline marketplace and business tools for vendors and merchants.",
    "/brand-protection":
      "Learn how to report suspected counterfeit goods and other marketplace listing concerns to Whazzonline.",
    "/about":
      "Learn about Whazzonline, the Nigerian marketplace operated by Blawdigital Limited.",
    "/careers":
      "Find information about career enquiries and opportunities with Whazzonline.",
    "/sustainability":
      "Read Whazzonline's published sustainability information and contact us with questions or proposals.",
    "/contact":
      "Find current Whazzonline support contact channels and get help with orders or vendor accounts.",
    "/privacy-policy":
      "Read the official Whazzonline Privacy Policy covering personal data and platform services.",
    "/terms-of-service":
      "Read the official Whazzonline Terms of Service for use of the platform.",
    "/cookie-policy":
      "Read the official Whazzonline Cookie Policy and information about cookie choices.",
    "/vendor-terms":
      "Read the official Whazzonline Vendor Terms and Conditions for sellers on the platform.",
    "/shipping-returns":
      "Read Whazzonline's official delivery, shipping, returns, refunds and cancellation policies.",
    "/support":
      "Find help for Whazzonline purchases, order issues, returns and support contact options.",
    "/faqs/question":
      "Find answers about shopping, accounts, vendors, payments, delivery and returns on Whazzonline.",
    "/payment-methods":
      "See the payment methods currently offered in Whazzonline checkout.",
  };
  return {
    title: label ? `${label} | Whazzonline` : SITE_TITLE,
    description: descriptions[pathname] || SITE_DESCRIPTION,
    robots: privatePage ? "noindex, nofollow" : "index, follow",
  };
}
