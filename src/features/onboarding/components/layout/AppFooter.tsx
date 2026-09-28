import { useNavigate } from "react-router-dom";
import logo from "../../../../assets/images/logo.png"
import facebook from "../../../../assets/images/facebook.png"
import instagram from "../../../../assets/images/instagram.png"
import linkedIn from "../../../../assets/images/linkedIn.png"



export default function AppFooter() {
    const navigate = useNavigate();
    return (
        <footer className="border-t border-gray-200 bg-[#F4F4F4]">
            <div className="mx-auto w-full max-w-[1600px] px-5 pt-10 sm:px-8 lg:px-10">
                {/* Logo */}
                <div className="pt-2">
                    <img
                        src={logo}
                        alt="WhazzOnline"
                        className="h-7 w-auto object-contain sm:h-8"
                    />
                </div>

                {/* Main footer */}
                <div className="grid grid-cols-1 gap-10 pb-12 pt-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">

                    {/* Marketplace */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            Marketplace
                        </h3>

                        <div className="mt-5 space-y-3">
                            <button
                                type="button"
                                onClick={() => navigate("/vendors")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Buy on WhazzOnline
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/sell")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Sell on WhazzOnline
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/business")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                WhazzOnline for Business
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/brand-protection")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Brand Protection
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/payment-methods")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Payment method
                            </button>
                        </div>
                    </div>

                    {/* Companies */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
                            Companies
                        </h3>

                        <div className="mt-5 space-y-3">
                            <button
                                type="button"
                                onClick={() => navigate("/about")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                About Us
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/careers")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Careers
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/sustainability")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Sustainability
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/contact")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Contact
                            </button>
                        </div>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
                            Legal
                        </h3>

                        <div className="mt-5 space-y-3">
                            <button
                                type="button"
                                onClick={() => navigate("/privacy")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Privacy Policy
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/terms")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Terms of Service
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/cookies")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Cookie Policy
                            </button>
                        </div>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-900">
                            Resources
                        </h3>

                        <div className="mt-5 space-y-3">
                            <button
                                type="button"
                                onClick={() => navigate("/support")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Support Center
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/shipping-returns")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Shipping & Returns
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/faqs")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                FAQs
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/contact")}
                                className="block text-sm text-gray-500 transition hover:text-gray-900"
                            >
                                Contact Us
                            </button>
                        </div>
                    </div>

                    {/* Brand */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            WhazzOnline
                        </h3>

                        <p className="mt-5 max-w-xs text-sm leading-6 text-gray-500">
                            Shop, sell, and connect with trusted vendors on
                            WhazzOnline.
                        </p>
                    </div>
                </div>
                {/* Bottom */}
                <div className="mt-12 flex items-center justify-between border-t border-gray-200 pb-10 pt-6">
                    <p className="text-sm text-gray-400">
                        © {new Date().getFullYear()} WhazzOnline Inc. All rights reserved.
                    </p>

                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            className="transition-opacity hover:opacity-70"
                            aria-label="Logo 1"
                        >
                            <img
                                src={facebook}
                                alt="Logo 1"
                                className="h-7 w-auto object-contain"
                            />
                        </button>

                        <button
                            type="button"
                            className="transition-opacity hover:opacity-70"
                            aria-label="Logo 2"
                        >
                            <img
                                src={instagram}
                                alt="Logo 2"
                                className="h-7 w-auto object-contain"
                            />
                        </button>

                        <button
                            type="button"
                            className="transition-opacity hover:opacity-70"
                            aria-label="Logo 3"
                        >
                            <img
                                src={linkedIn}
                                alt="Logo 3"
                                className="h-7 w-auto object-contain"
                            />
                        </button>
                    </div>
                </div>

            </div>
        </footer>
    );
}