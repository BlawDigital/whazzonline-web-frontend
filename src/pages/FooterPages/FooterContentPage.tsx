import { ArrowRight, BadgeCheck, BriefcaseBusiness, Building2, Leaf, ShieldCheck, Store } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { CommerceLayout } from "../../features/checkout/components/CommerceLayout";
import { SupportContactDetails } from "../../features/support/SupportContactDetails";

const primaryLinkClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#22b162] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#168b4b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]";

const pages = {
  "/sell": {
    eyebrow: "For vendors",
    title: "Bring your business to Whazzonline",
    description:
      "Create a seller account, set up your store and list your products for customers to discover. You can begin with the existing registration and store setup flow.",
    icon: Store,
    sections: [
      {
        title: "A clear path to getting started",
        body: "Register or sign in, complete the store setup with your business details, and prepare accurate product listings. Vendor verification and any licences needed for your product category are described in the Vendor Terms.",
      },
      {
        title: "What to have ready",
        body: "The information requested depends on whether you register as a business or an individual and what you sell. Review the Vendor Terms before starting so you can prepare the applicable identity, business, bank and product-licensing information.",
      },
    ],
    action: { label: "Create a seller account", to: "/auth/register" },
    secondary: { label: "Continue store setup", to: "/seller/setup" },
    policy: true,
  },
  "/business": {
    eyebrow: "For businesses",
    title: "Commerce tools for businesses",
    description:
      "Whazzonline brings vendor storefronts, product listings and customer orders together with business-facing tools for managing commerce.",
    icon: Building2,
    sections: [
      {
        title: "Sell through your own storefront",
        body: "Set up a vendor store, manage product information and stock, and receive orders through the Whazzonline marketplace.",
      },
      {
        title: "Tools for day-to-day operations",
        body: "The platform includes seller order and support workflows, invoices, and business tools described in our policies, including POS and related services where available. Availability and terms may depend on the service.",
      },
    ],
    action: { label: "Explore the seller setup", to: "/sell" },
    secondary: { label: "Read Vendor Terms", to: "/vendor-terms" },
  },
  "/brand-protection": {
    eyebrow: "Trust on the marketplace",
    title: "Brand and intellectual property concerns",
    description:
      "Whazzonline’s Vendor Terms prohibit counterfeit, replica and unlicensed branded goods. We provide channels for customers and rights holders to raise a concern for review.",
    icon: ShieldCheck,
    sections: [
      {
        title: "Report a concern",
        body: "If an item in an order appears counterfeit or otherwise violates your rights, report the issue from the order where possible, or contact Whazzonline with the listing and supporting details. We can review information submitted; a report does not guarantee a particular outcome.",
      },
      {
        title: "How the platform responds",
        body: "The Vendor Terms allow Whazzonline to flag, suppress or remove listings that do not meet platform standards, and to take action in response to credible counterfeit complaints. Any action is assessed under the applicable terms and circumstances.",
      },
    ],
    action: { label: "Visit Support Center", to: "/support" },
    secondary: { label: "Contact Whazzonline", to: "/contact" },
    policy: true,
  },
  "/about": {
    eyebrow: "About Whazzonline",
    title: "Every side of commerce",
    description:
      "Whazzonline is a Nigerian marketplace operated by Blawdigital Limited, connecting customers with vendors and helping businesses present and manage their products online.",
    icon: BadgeCheck,
    sections: [
      {
        title: "A marketplace for buyers and sellers",
        body: "Customers can explore vendor stores and products. Vendors can build a storefront, publish listings and manage orders through the platform.",
      },
      {
        title: "The company behind the platform",
        body: "Whazzonline is a brand division of Blawdigital Limited, a company incorporated in Nigeria (RC No. 8770354), as stated in the Whazzonline Terms of Service.",
      },
    ],
    action: { label: "Browse vendors", to: "/vendors" },
    secondary: { label: "Sell on Whazzonline", to: "/sell" },
  },
  "/careers": {
    eyebrow: "Careers",
    title: "Work with Whazzonline",
    description:
      "We’re interested in hearing from people who want to help improve how customers and businesses connect through commerce.",
    icon: BriefcaseBusiness,
    sections: [
      {
        title: "Current opportunities",
        body: "There are no verified open positions or published application process available on the platform right now.",
      },
      {
        title: "Make an enquiry",
        body: "If you would like to ask about future opportunities, use the contact details available on our Contact page. Please include the area of work you are interested in.",
      },
    ],
    action: { label: "Contact Whazzonline", to: "/contact" },
  },
  "/sustainability": {
    eyebrow: "Sustainability",
    title: "Building a more considered approach",
    description:
      "We want our marketplace to make it easier for businesses and customers to connect. We also aim to be transparent about what we have and have not formally published.",
    icon: Leaf,
    sections: [
      {
        title: "Our published commitments",
        body: "Whazzonline’s available company information does not currently set out specific environmental targets, programmes, certifications or partnerships. We therefore do not claim achievements or quantified environmental impact.",
      },
      {
        title: "Questions and proposals",
        body: "For questions or proposals related to sustainability, please contact Whazzonline. We will update this page if verified initiatives or commitments are formally published.",
      },
    ],
    action: { label: "Contact Whazzonline", to: "/contact" },
  },
  "/payment-methods": {
    eyebrow: "Checkout",
    title: "Payment methods",
    description:
      "The checkout currently offers card, bank transfer and Whazzonline Wallet. The options shown for an order are the options available to complete that checkout.",
    icon: BadgeCheck,
    sections: [
      {
        title: "Card and bank transfer",
        body: "Choose an available option during checkout and follow the payment instructions. Payment processing is handled through our platform’s payment processor.",
      },
      {
        title: "Whazzonline Wallet",
        body: "Wallet payment is only available to signed-in customers with an eligible wallet balance. As a Guest user, you are asked to sign in or choose another available method.",
      },
    ],
    action: { label: "Browse the marketplace", to: "/vendors" },
    note: "Payment options may vary by order and account.",
  },
} as const;

export function FooterContentPage() {
  const { pathname } = useLocation();

  if (pathname === "/contact") return <ContactPage />;

  const page = pages[pathname as keyof typeof pages];
  if (!page) return null;
  const Icon = page.icon;

  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <section className="overflow-hidden rounded-3xl bg-[#085E55] text-white">
          <div className="max-w-4xl px-5 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/75">
              <Icon size={18} aria-hidden="true" />
              <span>{page.eyebrow}</span>
            </div>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {page.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
              {page.description}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to={page.action.to}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#F7D118] px-6 py-3 text-sm font-semibold text-[#123f38] transition hover:bg-[#ffe45c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {page.action.label}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              {"secondary" in page && page.secondary && (
                <Link
                  to={page.secondary.to}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {page.secondary.label}
                </Link>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto mt-8 grid max-w-5xl gap-4 md:grid-cols-2 md:gap-6 lg:mt-10">
          {page.sections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
            >
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                {section.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        {"note" in page && page.note && (
          <p className="mx-auto mt-6 max-w-5xl text-sm leading-6 text-slate-600">
            {page.note}
          </p>
        )}

        {"policy" in page && page.policy && (
          <p className="mx-auto mt-6 max-w-5xl text-sm leading-6 text-slate-600">
            Please review the applicable{" "}
            <Link
              className="font-medium text-[#085E55] underline underline-offset-4"
              to="/vendor-terms"
            >
              Vendor Terms and Conditions
            </Link>
            .
          </p>
        )}
      </main>
    </CommerceLayout>
  );
}

function ContactPage() {
  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold text-[#168b4b]">We’re here to help</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Contact Whazzonline
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Find the right support for an order, ask a general question or get
            help with a vendor account. Public support channels shown below are
            loaded from Whazzonline’s current contact settings.
          </p>
        </header>

        <div className="mt-8 grid gap-5 md:grid-cols-[minmax(0,1.3fr)_minmax(250px,0.7fr)]">
          <SupportContactDetails />
          <section className="rounded-2xl bg-[#f3f8f5] p-5 sm:p-7">
            <h2 className="text-xl font-semibold text-slate-900">
              Get help with an order
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Sign in to view your purchases, report an issue or request a
              return. The relevant order information helps the support team
              review your request.
            </p>
            <Link className={`${primaryLinkClass} mt-5`} to="/orders">
              Open My Orders
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </section>
        </div>
        <p className="mt-6 text-sm text-slate-600">
          For common questions, visit the{" "}
          <Link
            className="font-medium text-[#085E55] underline underline-offset-4"
            to="/faqs/question"
          >
            FAQs
          </Link>{" "}
          or the{" "}
          <Link
            className="font-medium text-[#085E55] underline underline-offset-4"
            to="/support"
          >
            Support Center
          </Link>
          .
        </p>
      </main>
    </CommerceLayout>
  );
}
