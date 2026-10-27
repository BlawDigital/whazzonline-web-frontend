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
import { PaymentDocumentBrand } from "../../shared/components/PaymentDocumentBrand";
import type { Subscription } from "../profile/api/profileFinanceApi";
export default function MerchantSubscriptionPage() {
  const { data, isLoading, error, refetch } = useGetSubscriptionQuery(
    undefined,
    { refetchOnMountOrArgChange: true },
  );
  const [receipt, setReceipt] = useState<
    NonNullable<Subscription["payments"]>[number] | null
  >(null);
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
    <div className="print:[&_header]:hidden print:[&_footer]:hidden">
      <CommerceLayout>
        <main className="mx-auto min-h-[65vh] max-w-xl px-5 py-12">
          <Link to="/profile" className="text-sm text-gray-500 print:hidden">
            ‹ Profile
          </Link>
          <h1 className="mt-4 text-2xl font-semibold print:hidden">
            Merchant subscription
          </h1>
          {isLoading ? (
            <LoadingSkeleton label="Loading subscription" />
          ) : error ? (
            <p role="alert" className="mt-5 text-sm text-gray-500">
              {getApiErrorMessage(
                error,
                "Complete and verify your merchant profile to view your subscription.",
              )}
              <button onClick={() => void refetch()} className="ml-2 underline">
                Try again
              </button>
            </p>
          ) : (
            data && (
              <section className="mt-6 rounded-2xl border border-gray-100 p-6 print:hidden">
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
                <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">
                  {data.canPay
                    ? "Your subscription payment is due. Pay securely with Paystack below."
                    : (data.trialActive ?? data.paidPayments === 0)
                      ? "Your free first month is active. Payment becomes available when the trial ends."
                      : "Your subscription is paid up to the next due date. No payment is needed now."}
                </p>
                {data.email === null && (
                  <p className="mt-3 text-sm text-amber-700">
                    Add your email address in{" "}
                    <Link to="/profile" className="underline">
                      Profile settings
                    </Link>{" "}
                    before making a payment.
                  </p>
                )}
                <button
                  disabled={
                    paying || verifying || !data.canPay || data.email === null
                  }
                  onClick={() => void pay()}
                  className="mt-6 rounded-full bg-[#21b163] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40"
                >
                  {paying ? "Opening payment…" : "Pay monthly subscription"}
                </button>
              </section>
            )
          )}
          {!!data?.payments?.length && (
            <section className="mt-8 print:hidden">
              <h2 className="text-lg font-semibold">Payment history</h2>
              <div className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-100 px-4">
                {data.payments.map((payment) => (
                  <article
                    key={payment.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm"
                  >
                    <div>
                      <p className="font-medium">
                        {formatMoney(payment.amount)} · Month {payment.period}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(payment.paidAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => setReceipt(payment)}
                      className="text-sm text-green-700 underline"
                    >
                      View receipt
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
          {receipt && (
            <section className="mt-8 rounded-2xl border border-gray-100 p-6 print:mt-0 print:border-0">
              <PaymentDocumentBrand />
              <h2 className="text-xl font-semibold">
                Subscription payment receipt
              </h2>
              <dl className="mt-6 grid gap-4 text-sm">
                <div>
                  <dt className="text-gray-500">Plan</dt>
                  <dd>
                    {data?.name} · Month {receipt.period}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Amount paid</dt>
                  <dd className="font-semibold text-green-700">
                    {formatMoney(receipt.amount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Paid on</dt>
                  <dd>{new Date(receipt.paidAt).toLocaleString("en-GB")}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Payment reference</dt>
                  <dd className="break-all">{receipt.reference}</dd>
                </div>
              </dl>
              <button
                onClick={() => window.print()}
                className="mt-6 rounded-full bg-[#22b162] px-5 py-3 text-sm text-white print:hidden"
              >
                Print / Save receipt as PDF
              </button>
            </section>
          )}
          {message && (
            <p
              role="status"
              className="mt-5 text-sm text-gray-600 print:hidden"
            >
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
    </div>
  );
}
