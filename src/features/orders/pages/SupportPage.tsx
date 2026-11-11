import { apiFetch } from "../../../core/api/apiFetch";
import { API_BASE_URL } from "../../../core/api/config";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
export default function SupportPage() {
  const [contact, setContact] = useState<{ email?: string; phone?: string }>(
    {},
  );
  useEffect(() => {
    const abort = new AbortController();
    void apiFetch(
      `${API_BASE_URL}/support/contact`,
      { signal: abort.signal },
    )
      .then((response) => (response.ok ? response.json() : {}))
      .then(setContact)
      .catch(() => {});
    return () => abort.abort();
  }, []);
  return (
    <CommerceLayout>
      <main className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="text-2xl font-semibold">Support Center</h1>
        <p className="mt-5 leading-7 text-gray-600">
          For an issue with a purchase, open the order and choose Report Issue.
          For a delivered item, choose Return Item to request a return. The
          support team can review your order details and any refund request.
        </p>
        <Link
          to="/orders"
          className="mt-7 inline-block rounded-full bg-[#22b162] px-7 py-3 text-white"
        >
          Open My Purchases
        </Link>
        <div className="mt-8 grid gap-3 text-green-700">
          {contact.email && (
            <a href={`mailto:${contact.email}`}>
              Email support: {contact.email}
            </a>
          )}
          {contact.phone && (
            <a href={`tel:${contact.phone}`}>Call support: {contact.phone}</a>
          )}
        </div>
      </main>
    </CommerceLayout>
  );
}
