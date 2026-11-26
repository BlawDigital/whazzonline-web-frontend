import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../../core/api/config";
import { apiFetch } from "../../core/api/apiFetch";

type SupportContact = {
  email: string | null;
  phone: string | null;
};

function isSupportContact(value: unknown): value is SupportContact {
  return (
    typeof value === "object" &&
    value !== null &&
    "email" in value &&
    "phone" in value &&
    (typeof value.email === "string" || value.email === null) &&
    (typeof value.phone === "string" || value.phone === null)
  );
}

export function SupportContactDetails() {
  const [contact, setContact] = useState<SupportContact | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void apiFetch(`${API_BASE_URL}/support/contact`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("Support contact information is unavailable.");
        const data: unknown = await response.json();
        if (!isSupportContact(data))
          throw new Error("Support contact information is unavailable.");
        setContact(data);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Support contact information is unavailable.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setLoading(true);
    setError("");
    setAttempt((value) => value + 1);
  };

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
      {loading ? (
        <p role="status" className="mt-3 text-sm text-slate-600">
          Loading current support contact details…
        </p>
      ) : error ? (
        <div className="mt-3" role="alert">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-3 min-h-11 rounded-full border border-[#085E55] px-4 text-sm font-semibold text-[#085E55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
          >
            Try again
          </button>
        </div>
      ) : contact?.email || contact?.phone ? (
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-sm">
          {contact.email && (
            <a
              className="min-h-11 py-3 font-medium text-[#085E55] underline underline-offset-4 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
              href={`mailto:${contact.email}`}
            >
              Email {contact.email}
            </a>
          )}
          {contact.phone && (
            <a
              className="min-h-11 py-3 font-medium text-[#085E55] underline underline-offset-4 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#085E55]"
              href={`tel:${contact.phone}`}
            >
              Call {contact.phone}
            </a>
          )}
        </div>
      ) : (
        <div className="mt-3 text-sm leading-6 text-slate-600">
          <p>
            For order questions, email{" "}
            <a
              className="font-medium text-[#085E55] underline underline-offset-4"
              href="mailto:mena@blawdigital.com"
            >
              mena@blawdigital.com
            </a>{" "}
            or call{" "}
            <a
              className="font-medium text-[#085E55] underline underline-offset-4"
              href="tel:09161031080"
            >
              09161031080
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
      )}
    </section>
  );
}
