import { useNavigate } from "react-router-dom";
import facebook from "../../../../assets/images/facebook.png";
import instagram from "../../../../assets/images/instagram.png";
import linkedIn from "../../../../assets/images/linkedIn.png";
import { BrandLogo } from "../../../../components/branding/BrandLogo";
import { MobileWebFooter } from "../../../../components/layout/MobileWebFooter";

export default function AppFooter({ light = false }: { light?: boolean }) {
  const navigate = useNavigate();
  return (
    <>
      <MobileWebFooter />
      <div className="hidden lg:block">
        <footer
          className={
            light
              ? "border-t border-gray-100 bg-[#f4f4f4] [&_h3]:text-[#242424] [&_h3]:text-base [&_button]:text-[#666] [&_button:hover]:text-[#222] [&_p]:text-[#777] [&_div.border-t]:border-gray-200"
              : "border-t border-white/10 bg-[#085E55]"
          }
        >
          <div
            className={
              light
                ? "mx-auto w-[88.4%] max-w-[1440px] pt-4"
                : "mx-auto w-full max-w-[1600px] px-5 pt-10 sm:px-8 lg:px-10"
            }
          >
            {/* Logo */}
            <div className="pt-2">
              <BrandLogo />
            </div>

            {/* Main footer */}
            <div
              className={`grid grid-cols-1 gap-10 pb-12 pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8 ${light ? "lg:pl-[7%]" : ""}`}
            >
              {/* Marketplace */}
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Marketplace
                </h3>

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
            <div
              className={`mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pb-10 pt-6 ${light ? "lg:ml-[7%] lg:mr-[5%] lg:pb-28" : ""}`}
            >
              <p className="text-sm text-gray-400">
                © {new Date().getFullYear()} WhazzOnline Inc. All rights
                reserved.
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
      </div>
    </>
  );
}
