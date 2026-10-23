import { useNavigate } from "react-router-dom";
import facebook from "../../../../assets/images/facebook.png";
import instagram from "../../../../assets/images/instagram.png";
import linkedIn from "../../../../assets/images/linkedIn.png";
import { BrandLogo } from "../../../../components/branding/BrandLogo";

export default function AppFooter() {
  const navigate = useNavigate();
  return ( 
    <footer className="border-t border-white/10 bg-[#085E55]">
      <div className="mx-auto w-full max-w-[1600px] px-5 pt-10 sm:px-8 lg:px-10">
        {/* Logo */}
        <div className="pt-2">
          <BrandLogo />
        </div>

        {/* Main footer */}
        <div className="grid grid-cols-1 gap-10 pb-12 pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Marketplace */}
          <div>
            <h3 className="text-lg font-semibold text-white">Marketplace</h3>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => navigate("/vendors")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Buy on WhazzOnline
              </button>

              <button
                type="button"
                onClick={() => navigate("/sell")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Sell on WhazzOnline
              </button>

              <button
                type="button"
                onClick={() => navigate("/business")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                WhazzOnline for Business
              </button>

              <button
                type="button"
                onClick={() => navigate("/brand-protection")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Brand Protection
              </button>
            </div>
          </div>

          {/* Companies */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              Companies
            </h3>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => navigate("/about")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                About Us
              </button>

              <button
                type="button"
                onClick={() => navigate("/careers")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Careers
              </button>

              <button
                type="button"
                onClick={() => navigate("/sustainability")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Sustainability
              </button>

              <button
                type="button"
                onClick={() => navigate("/contact")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Contact
              </button>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              Legal
            </h3>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => navigate("/privacy")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Privacy Policy
              </button>

              <button
                type="button"
                onClick={() => navigate("/terms")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Terms of Service
              </button>

              <button
                type="button"
                onClick={() => navigate("/cookies")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Cookie Policy
              </button>
            </div>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              Resources
            </h3>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => navigate("/support")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Support Center
              </button>

              <button
                type="button"
                onClick={() => navigate("/shipping-returns")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Shipping & Returns
              </button>

              <button
                type="button"
                onClick={() => navigate("/faqs/question")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                FAQs
              </button>

              <button
                type="button"
                onClick={() => navigate("/payment-methods")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Payment method
              </button>

              <button
                type="button"
                onClick={() => navigate("/contact")}
                className="block text-sm text-white/70 transition hover:text-white"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
        {/* Bottom */}
        <div className="mt-12 flex items-center justify-between border-t border-white/10 pb-10 pt-6">
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} WhazzOnline Inc. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              className="transition-opacity hover:opacity-70"
              aria-label="Facebook"
            >
              <img
                src={facebook}
                alt="Facebook"
                className="h-7 w-auto object-contain"
              />
            </button>

            <button
              type="button"
              className="transition-opacity hover:opacity-70"
              aria-label="Instagram"
            >
              <img
                src={instagram}
                alt="Instagram"
                className="h-7 w-auto object-contain"
              />
            </button>

            <button
              type="button"
              className="transition-opacity hover:opacity-70"
              aria-label="LinkedIn"
            >
              <img
                src={linkedIn}
                alt="LinkedIn"
                className="h-7 w-auto object-contain"
              />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
