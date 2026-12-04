import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";
import { BrandLogo } from "../../../../components/branding/BrandLogo";
const columns = [
  {
    title: "MARKETPLACE",
    links: [
      ["Buy on Whazzonline", "/vendors"],
      ["Sell on Whazzonline", "/sell"],
      ["Whazzonline for Business", "/business"],
      ["Brand Protection", "/brand-protection"],
    ],
  },
  {
    title: "COMPANIES",
    links: [
      ["About Us", "/about"],
      ["Careers", "/careers"],
      ["Sustainability", "/sustainability"],
      ["Contact", "/contact"],
    ],
  },
  {
    title: "LEGAL",
    links: [
      ["Privacy Policy", "/privacy-policy"],
      ["Terms of Service", "/terms-of-service"],
      ["Cookie Policy", "/cookie-policy"],
      ["Delivery & Shipping Policy", "/shipping-returns#delivery-policy"],
      ["Returns & Refunds Policy", "/shipping-returns#returns-policy"],
      ["Vendor Terms & Conditions", "/vendor-terms"],
    ],
  },
  {
    title: "RESOURCES",
    links: [
      ["Support Center", "/support"],
      ["FAQs", "/faqs/question"],
      ["Payment methods", "/payment-methods"],
      ["Contact Us", "/contact"],
    ],
  },
];
export default function AppFooter() {
  return (
    <footer
      aria-label="Site footer"
      className="border-t border-white/10 bg-[#085E55] px-5 pb-12 pt-8 text-white/85 sm:px-8 lg:px-10 lg:pt-10"
    >
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="[&_img]:w-[100px] lg:[&_img]:w-[130px]">
          <BrandLogo />
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-10 lg:grid-cols-4 lg:gap-8 lg:py-3">
          {columns.map((column) => (
            <section key={column.title} className="min-w-0">
              <h2 className="mb-3 text-[13px] font-semibold leading-5 text-white lg:text-sm">
                {column.title}
              </h2>
              <ul className="space-y-1">
                {column.links.map(([label, to]) => (
                  <li key={to}>
                    <Link
                      className="flex min-h-11 items-center py-2 text-[13px] leading-5 hover:text-[#F7D118] hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-[#F7D118] sm:text-sm"
                      to={to}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="mt-8 flex flex-col items-start gap-5 border-t border-white/15 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="text-xs leading-5">
            © {new Date().getFullYear()} Whazzonline, a division of Blawdigital LTD. All rights reserved.
          </p>
          <nav aria-label="Social networks" className="flex gap-3">
            {[
              {
                Icon: FaFacebook,
                label: "Facebook",
                href: "https://www.facebook.com/search/top?q=whazzonline",
              },
              {
                Icon: FaInstagram,
                label: "Instagram",
                href: "https://www.instagram.com/",
              },
              {
                Icon: FaLinkedin,
                label: "LinkedIn",
                href: "https://www.linkedin.com/search/results/companies/?keywords=whazzonline",
              },
              {
                Icon: FaTwitter,
                label: "Twitter",
                href: "https://twitter.com/search?q=whazzonline",
              },
            ].map(({ Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-[#F7D118] hover:text-[#055744]"
              >
                <Icon size={21} />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
