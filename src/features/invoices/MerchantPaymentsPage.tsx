import { PasswordInput } from "../../shared/components/PasswordInput";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CommerceLayout } from "../checkout/components/CommerceLayout";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import {
  useMerchantPaymentStatusQuery,
  useConnectMerchantPaymentMutation,
  useDisconnectMerchantPaymentMutation,
} from "./invoiceApi";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
export default function MerchantPaymentsPage() {
  const { data, isLoading, error, refetch } = useMerchantPaymentStatusQuery();
  const [connect, { isLoading: connecting }] =
    useConnectMerchantPaymentMutation();
  const [disconnect, { isLoading: disconnecting }] =
    useDisconnectMerchantPaymentMutation();
  const [secretKey, setSecretKey] = useState(""),
    [message, setMessage] = useState("");
  return (
    <CommerceLayout>
      <main className="mx-auto min-h-[65vh] max-w-2xl px-5 py-10">
        <Link to="/profile" className="text-sm text-gray-500">
          ‹ Profile
        </Link>
        <h1 className="mt-5 text-2xl font-semibold">
          Merchant payment account
        </h1>
        {isLoading ? (
          <LoadingSkeleton label="Loading payment account" />
        ) : error || !data ? (
          <p role="alert" className="mt-5 text-sm text-gray-500">
            Complete your merchant profile to manage payments.
            <button className="ml-2 text-[#21b163]" onClick={() => refetch()}>
              Retry
            </button>
          </p>
        ) : (
          <>
            <section className="mt-6 rounded-2xl border border-gray-100 p-6">
              <h2 className="text-base font-semibold">
                Bank transfer invoices
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Buyers pay your bank account directly. Check your bank before
                confirming payment and issuing a receipt on Whazzonline.
              </p>
              <dl className="mt-5 space-y-3 text-sm">
                {[
                  ["Bank", data.bank.bankName],
                  ["Account name", data.bank.accountName],
                  ["Account number", data.bank.accountNumber],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-gray-500">{label}</dt>
                    <dd>{value || "Not added"}</dd>
                  </div>
                ))}
              </dl>
              <Link
                to="/seller/setup"
                className="mt-5 inline-block text-sm text-[#21b163]"
              >
                Update merchant bank details
              </Link>
            </section>
            <section className="mt-6 rounded-2xl border border-gray-100 p-6">
              <h2 className="text-base font-semibold">Secure checkout</h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Goods payments go through your own Paystack account and its
                configured settlement bank. Whazzonline uses its payment account
                for its own subscriptions.
              </p>
              {!data.enabled ? (
                <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  Merchant secure checkout is awaiting activation. Bank transfer
                  invoices are available now.
                </p>
              ) : data.connection ? (
                <>
                  <p className="mt-5 text-sm font-semibold text-[#21b163]">
                    Connected · {data.connection.mode} account
                  </p>
                  <p className="mt-3 text-xs text-gray-500">
                    Set this webhook URL in your merchant Paystack dashboard:
                  </p>
                  <input
                    readOnly
                    aria-label="Merchant webhook URL"
                    value={data.webhookUrl}
                    className="mt-2 w-full rounded-lg bg-gray-50 p-3 text-xs"
                  />
                  <button
                    disabled={disconnecting}
                    onClick={() =>
                      void disconnect()
                        .unwrap()
                        .catch((e) =>
                          setMessage(
                            getApiErrorMessage(e, "Unable to disconnect."),
                          ),
                        )
                    }
                    className="mt-5 text-sm text-red-500"
                  >
                    Disconnect future checkouts
                  </button>
                </>
              ) : (
                <form
                  className="mt-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setMessage("");
                    void connect({ secretKey })
                      .unwrap()
                      .then(() => {
                        setSecretKey("");
                        setMessage(
                          "Account connected. Configure the webhook shown below.",
                        );
                      })
                      .catch((e) =>
                        setMessage(
                          getApiErrorMessage(
                            e,
                            "Unable to connect this merchant account. Check your key and try again.",
                          ),
                        ),
                      );
                  }}
                >
                  <label className="block text-xs text-gray-500">
                    Your merchant Paystack secret key
                    <PasswordInput
                      required

                      autoComplete="off"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-gray-200 p-3 text-sm"
                    />
                  </label>
                  <p className="mt-3 text-xs leading-5 text-gray-500">
                    Use your own merchant key. Verify your payout account in
                    Paystack before enabling payments. Keys are encrypted on the
                    server.
                  </p>
                  <button
                    disabled={connecting}
                    className="mt-5 rounded-full bg-[#21b163] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40"
                  >
                    {connecting
                      ? "Connecting…"
                      : "Connect merchant Paystack account"}
                  </button>
                </form>
              )}
            </section>
          </>
        )}
        {message && (
          <p role="status" className="mt-5 text-sm text-gray-500">
            {message}
          </p>
        )}
      </main>
    </CommerceLayout>
  );
}
