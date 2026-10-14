import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CommerceLayout } from "../checkout/components/CommerceLayout";
import {
  useGetSubscriptionQuery,
  useSubscriptionCheckoutMutation,
  useVerifySubscriptionMutation,
} from "../profile/api/profileFinanceApi";
import { formatMoney } from "../profile/components/TransactionList";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
export default function MerchantSubscriptionPage() {
  const { data, isLoading, error } = useGetSubscriptionQuery();
  const [checkout, { isLoading: paying }] = useSubscriptionCheckoutMutation();
  const [verify, { isLoading: verifying }] = useVerifySubscriptionMutation();
  const [params, setParams] = useSearchParams();
  const [message, setMessage] = useState("");
  const checked = useRef(false);
  useEffect(() => {
    const reference = params.get("reference");
    if (!reference || checked.current) return;
    checked.current = true;
    verify(reference)
      .unwrap()
      .then(() => {
        setMessage("Subscription payment confirmed.");
        setParams({}, { replace: true });
      })
      .catch((e) =>
        setMessage(
          getApiErrorMessage(
            e,
            "Payment verification failed. You can retry below.",
          ),
        ),
      );
  }, [params, setParams, verify]);
  async function pay() {
    try {
      const result = await checkout().unwrap();
      const target = new URL(result.url);
      if (
        target.protocol !== "https:" ||
        target.hostname !== "checkout.paystack.com"
      )
        throw new Error("Invalid checkout URL");
      window.location.assign(result.url);
    } catch (e) {
      setMessage(getApiErrorMessage(e, "Unable to open payment. Try again."));
    }
  }
  return (
    <CommerceLayout>
      <main className="mx-auto min-h-[65vh] max-w-xl px-5 py-12">
        <Link to="/profile" className="text-sm text-gray-500">
          ‹ Profile
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">Merchant subscription</h1>
        {isLoading ? (
          <LoadingSkeleton label="Loading subscription" />
        ) : error ? (
          <p role="alert" className="mt-5 text-sm text-gray-500">
            {getApiErrorMessage(
              error,
              "Complete and verify your merchant profile to view your subscription.",
            )}
          </p>
        ) : (
          data && (
            <section className="mt-6 rounded-2xl border border-gray-100 p-6">
              <h2 className="text-base font-semibold">{data.name}</h2>
              <p className="mt-3 text-2xl font-bold">
                {formatMoney(data.amount)}{" "}
                <span className="text-sm font-normal text-gray-500">
                  per month
                </span>
              </p>
              <p className="mt-5 text-sm text-gray-500">
                Free first month ends{" "}
                {new Date(data.trialEndsAt).toLocaleDateString("en-GB")}.
              </p>
              <p className="mt-2 text-sm text-gray-500">
                {data.paidPayments} paid months · Next payment due{" "}
                {new Date(data.dueAt).toLocaleDateString("en-GB")}.
              </p>
              <button
                disabled={paying || verifying || !data.canPay}
                onClick={() => void pay()}
                className="mt-6 rounded-full bg-[#21b163] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40"
              >
                {paying ? "Opening payment…" : "Pay monthly subscription"}
              </button>
            </section>
          )
        )}
        {message && (
          <p role="status" className="mt-5 text-sm text-gray-600">
            {message}
          </p>
        )}
        {params.get("reference") && !verifying && (
          <button
            onClick={() => {
              checked.current = false;
              void verify(params.get("reference")!)
                .unwrap()
                .then(() => {
                  setMessage("Subscription payment confirmed.");
                  setParams({}, { replace: true });
                })
                .catch((e) =>
                  setMessage(
                    getApiErrorMessage(e, "Payment verification failed."),
                  ),
                );
            }}
            className="mt-4 text-sm text-[#21b163]"
          >
            Retry payment verification
          </button>
        )}
      </main>
    </CommerceLayout>
  );
}
