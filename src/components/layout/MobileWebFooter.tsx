import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";
import { BrandLogo } from "../branding/BrandLogo";
const columns = [
  {
    title: "Marketplace",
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
      ["Terms of service", "/terms-of-service"],
      ["Cookie Policy", "/cookie-policy"],
    ],
  },
  {
    title: "RESOURCES",
    links: [
      ["Support Center", "/support"],
      ["Shipping & Returns", "/shipping-returns"],
      ["FAQs", "/faqs/question"],
      ["Payment method", "/payment-methods"],
      ["Contact Us", "/contact"],
    ],
  },
];
export function MobileWebFooter() {
  return (
    <footer className="bg-[#f4f4f4] px-[7%] pb-14 pt-8 text-[#666] lg:hidden">
      <div className="[&_img]:w-[76px]">
        <BrandLogo />
      </div>
      <div className="mt-5 grid grid-cols-[1.4fr_1fr_1.1fr_1.25fr] gap-3">
        {columns.map((column) => (
          <section key={column.title} className="min-w-0">
            <h2 className="mb-3 text-[9px] font-semibold text-[#252525]">
              {column.title}
            </h2>
            <ul className="space-y-2">
              {column.links.map(([label, to]) => (
                <li key={to}>
                  <Link
                    className="block text-[8px] leading-[1.5] hover:underline"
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
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-5">
        <p className="text-[8px]">
          © {new Date().getFullYear()} Whazzonline Inc. All rights reserved.
        </p>
        <nav aria-label="Social networks" className="flex gap-2">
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
              className="grid h-7 w-7 place-items-center rounded-full bg-white text-black"
            >
              <Icon size={17} />
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
