import { ArrowRight, CircleHelp } from "lucide-react";
import { Link } from "react-router-dom";
import { SupportContactDetails } from "../../support/SupportContactDetails";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";

export default function SupportPage() {
  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold text-[#168b4b]">Help & support</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Support Center
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Find help for an order, delivery or return, or check the FAQs for
            answers about using Whazzonline.
          </p>
        </header>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <h2 className="text-xl font-semibold text-slate-900">
              Help with a purchase
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Open an order to report a problem or request a return. Eligibility
              and time limits are set out in the relevant policies.
            </p>
            <Link
              to="/orders"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#22b162] px-5 py-3 text-sm font-semibold text-white hover:bg-[#168b4b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
            >
              Open My Orders
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-[#f3f8f5] p-5 sm:p-7">
            <CircleHelp className="text-[#085E55]" size={22} aria-hidden="true" />
            <h2 className="mt-3 text-xl font-semibold text-slate-900">
              Browse self-service help
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Find guidance about accounts, vendors, payment methods, delivery
              and returns.
            </p>
            <Link
              to="/faqs/question"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#085E55]/20 bg-white px-5 py-3 text-sm font-semibold text-[#085E55] hover:bg-[#eef8f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
            >
              Read the FAQs
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </section>
        </div>

        <div className="mt-5">
          <SupportContactDetails />
        </div>
      </main>
    </CommerceLayout>
  );
}
