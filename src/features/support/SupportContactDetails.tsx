import { Link } from "react-router-dom";

export function SupportContactDetails() {
  return (
    <section
      aria-labelledby="support-contact-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
    >
      <h2
        id="support-contact-heading"
        className="text-xl font-semibold text-slate-900"
      >
        Contact support
      </h2>
      <div className="mt-3 text-sm leading-6 text-slate-600">
          <p>
            For order questions, email{" "}
            <a
              className="font-medium text-[#085E55] underline underline-offset-4"
              href="mailto:support@blawdigital.com"
            >
              support@blawdigital.com
            </a>{" "}
            or call{" "}
            <a
              className="font-medium text-[#085E55] underline underline-offset-4"
              href="tel:+2349161031080"
            >
              +234 916 103 1080
            </a>
            . You can also use the support options in your account or browse
            the{" "}
            <Link
              className="font-medium text-[#085E55] underline underline-offset-4"
              to="/faqs/question"
            >
              FAQs
            </Link>{" "}
            for self-service help.
          </p>
      </div>
    </section>
  );
}
