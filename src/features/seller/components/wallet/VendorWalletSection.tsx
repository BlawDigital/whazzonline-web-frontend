
import { useState } from "react";
import {
  CheckCircle2,
  Wallet,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import {
  useGetVendorFinanceQuery,
  useConnectVendorPaystackMutation,
} from "../../api/vendorFinanceApi";

import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { getApiErrorMessage } from "../../../../core/api/getApiErrorMessage";

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export function VendorWalletSection({
  userId,
}: {
  userId: string;
}) {
  const finance = useGetVendorFinanceQuery(userId, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });

  const [connect, connectionState] =
    useConnectVendorPaystackMutation();

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (finance.isLoading) {
    return (
      <LoadingSkeleton
        variant="profile"
        label="Loading vendor wallet"
      />
    );
  }

  if (finance.isError || !finance.data) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-gray-100 p-6 text-sm"
      >
        Unable to load your vendor wallet.

        <button
          onClick={() => void finance.refetch()}
          className="ml-3 font-semibold text-[#24b565]"
        >
          Retry
        </button>
      </div>
    );
  }

  const data = finance.data;
  const connected = data.paystackConnected;

  const hasBankDetails = Boolean(
    data.bankAccount.bankName &&
    data.bankAccount.bankCode &&
    data.bankAccount.accountNumber &&
    data.bankAccount.accountName,
  );

  const handleConnect = async () => {
    setNotice(null);

    try {
      const result = await connect(userId).unwrap();

      setNotice({
        type: "success",
        message: result.message,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: getApiErrorMessage(
          error,
          "Unable to connect your Paystack account. Please try again.",
        ),
      });
    }
  };

  return (
    <div className="space-y-7">

      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e9f7ef] text-[#24b565]">
            <Wallet size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-semibold">
              Vendor Wallet
            </h1>

            <p className="text-sm text-gray-500">
              {data.storeName}
            </p>
          </div>
        </div>
      </div>

      {/* Paystack connection */}
      <section className="rounded-2xl border border-gray-100 p-5 sm:p-7">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">
            Paystack settlement account
          </h2>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              connected
                ? "bg-green-50 text-green-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {connected ? "Connected" : "Not connected"}
          </span>
        </div>

        {connected ? (
          <div className="mt-5 space-y-4">

            <div className="flex items-center gap-2 text-sm font-medium text-green-700">
              <CheckCircle2 size={19} />
              Your Paystack settlement account is connected.
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">
                Settlement account
              </p>

              <p className="mt-2 font-semibold">
                {data.bankAccount.accountName}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                {data.bankAccount.bankName}
              </p>

              <p className="mt-1 text-sm text-gray-600">
                Account ending in{" "}
                {data.bankAccount.accountNumber?.slice(-4)}
              </p>
            </div>

          </div>
        ) : (
          <div className="mt-5">
            <p className="text-sm leading-6 text-gray-600">
              Connect your Paystack settlement account to receive
              your share of marketplace card payments directly.
              We will use the bank account already saved in your
              Store Setup.
            </p>

            {!hasBankDetails && (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                Complete your bank details in Store Setup before
                connecting Paystack.
              </p>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={!hasBankDetails || connectionState.isLoading}
          onClick={() => void handleConnect()}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#24b565] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1c9954] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {connectionState.isLoading ? (
            <>
              <RefreshCw size={17} className="animate-spin" />
              Connecting...
            </>
          ) : connected ? (
            <>
              <RefreshCw size={17} />
              Refresh connection
            </>
          ) : (
            <>
              <ShieldCheck size={17} />
              Connect Paystack
            </>
          )}
        </button>

        {notice && (
          <p
            role="status"
            className={`mt-4 rounded-xl p-3 text-sm ${
              notice.type === "success"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {notice.message}
          </p>
        )}
      </section>

      {/* Earnings overview */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Earnings overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">

          <div className="rounded-2xl border border-gray-100 p-5">
            <p className="text-sm text-gray-500">
              Gross sales
            </p>

            <p className="mt-2 text-2xl font-bold">
              {formatMoney(data.grossSales)}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 p-5">
            <p className="text-sm text-gray-500">
              Net earnings
            </p>

            <p className="mt-2 text-2xl font-bold">
              {formatMoney(data.netEarnings)}
            </p>
          </div>

        </div>
      </section>

      {/* Recent earnings */}
      <section className="rounded-2xl border border-gray-100 p-5 sm:p-6">
        <h2 className="text-lg font-semibold">
          Recent earnings
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Your latest recorded marketplace sales.
        </p>

        {data.recentEarnings.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            No earnings recorded yet.
          </p>
        ) : (
          <div className="mt-5 divide-y divide-gray-100">
            {data.recentEarnings.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-medium">
                    {item.description}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(item.createdAt).toLocaleDateString(
                      "en-NG",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-semibold text-green-700">
                  +{formatMoney(item.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="text-xs leading-5 text-gray-500">
        Marketplace card payments are settled through Paystack
        directly to your connected settlement account. The earnings
        shown here are sales records, not funds held in a WhazzOnline
        withdrawable balance.
      </p>
    </div>
  );
}