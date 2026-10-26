import {
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  MapPin,
  Wallet,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";
import { CommerceLayout } from "../components/CommerceLayout";
import { formatNaira } from "../utils/currency";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import {
  useWalletChallengeMutation,
  useWalletOrderQuery,
  useWalletStateQuery,
  useSaveWalletPinMutation,
  usePayWalletMutation,
} from "../../invoices/merchantOrderApi";
import "../commerceDesign.css";
function walletUserId(token: string | null | undefined) {
  try {
    return token
      ? (
          JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
          ) as { sub: string }
        ).sub
      : "";
  } catch {
    return "";
  }
}
export function WalletPinForm({
  userId,
  onDone,
}: {
  userId: string;
  onDone: () => void;
}) {
  const [channel, setChannel] = useState<"email" | "phone">("email");
  const [challenge, setChallenge] = useState<{
    challengeId: string;
    destination: string;
  }>();
  const [code, setCode] = useState(""),
    [pin, setPin] = useState(""),
    [confirmation, setConfirmation] = useState(""),
    [visible, setVisible] = useState(false),
    [error, setError] = useState("");
  const [request, requestState] = useWalletChallengeMutation(),
    [save, saveState] = useSaveWalletPinMutation();
  const wallet = useWalletStateQuery(userId, {
    skip: !userId,
    refetchOnMountOrArgChange: true,
  });
  const channels = wallet.data?.verificationChannels ?? ["email", "phone"];
  const selectedChannel = channels.includes(channel) ? channel : channels[0];
  const firstSetup = wallet.data?.pinConfigured === false;
  const busy =
    requestState.isLoading || saveState.isLoading || wallet.isFetching;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        void (async () => {
          try {
            if (!wallet.data)
              throw new Error("Reload your wallet before setting a PIN.");
            if (!firstSetup && !challenge) {
              if (!selectedChannel)
                throw new Error(
                  "Add an email address or phone number in your profile first.",
                );
              setChallenge(
                await request({ userId, channel: selectedChannel }).unwrap(),
              );
            } else {
              await save({
                userId,
                ...(firstSetup
                  ? {}
                  : { challengeId: challenge!.challengeId, code }),
                pin,
              }).unwrap();
              setPin("");
              setConfirmation("");
              onDone();
            }
          } catch (cause) {
            setError(
              getApiErrorMessage(cause, "Unable to update your wallet PIN."),
            );
          }
        })();
      }}
    >
      <h2 className="text-2xl font-semibold">
        {firstSetup ? "Set wallet PIN" : "Change / reset wallet PIN"}
      </h2>
      <p className="mt-3 text-sm text-gray-500">
        {firstSetup
          ? "Choose a private four-digit PIN and confirm it below."
          : "Verify a contact on your account, then choose a new four-digit PIN."}
      </p>
      {!firstSetup && !challenge ? (
        <label className="commerce-field">
          Send code by
          <select
            value={selectedChannel ?? ""}
            onChange={(event) =>
              setChannel(event.target.value as "email" | "phone")
            }
          >
            {channels.map((value) => (
              <option key={value} value={value}>
                {value === "email" ? "Email" : "Phone number"}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          {!firstSetup && challenge && (
            <>
              <p className="mt-5 text-sm text-gray-500">
                Code sent to {challenge.destination}
              </p>
              <label className="commerce-field">
                Verification code
                <input
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  maxLength={6}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, ""))
                  }
                />
              </label>
            </>
          )}
          {[
            { label: "New PIN", value: pin, set: setPin },
            { label: "Confirm PIN", value: confirmation, set: setConfirmation },
          ].map((field) => (
            <label key={field.label} className="commerce-field">
              {field.label}
              <span className="mt-2 flex items-center rounded-lg bg-[#fafafa] pr-3">
                <input
                  required
                  type={visible ? "text" : "password"}
                  inputMode="numeric"
                  autoComplete="new-password"
                  maxLength={4}
                  value={field.value}
                  onChange={(event) =>
                    field.set(event.target.value.replace(/\D/g, ""))
                  }
                  style={{ marginTop: 0 }}
                />
                <button
                  type="button"
                  onClick={() => setVisible(!visible)}
                  aria-label={visible ? "Hide PIN" : "Show PIN"}
                >
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
          ))}
        </>
      )}
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        disabled={
          busy ||
          !wallet.data ||
          ((firstSetup || !!challenge) &&
            (pin.length !== 4 ||
              (!firstSetup && code.length !== 6) ||
              pin !== confirmation))
        }
        className="commerce-primary mt-6 w-full"
      >
        {busy
          ? "Please wait…"
          : firstSetup || challenge
            ? "Save wallet PIN"
            : "Send verification code"}
      </button>
      {wallet.isError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          Unable to load your wallet.{" "}
          <button type="button" onClick={() => void wallet.refetch()}>
            Retry
          </button>
        </p>
      )}
      {!firstSetup && !channels.length && (
        <p role="alert" className="mt-3 text-sm">
          Add a contact in{" "}
          <Link className="underline" to="/profile">
            profile settings
          </Link>{" "}
          to reset your PIN.
        </p>
      )}
      {challenge && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setChallenge(undefined);
            setCode("");
          }}
          className="mt-4 w-full text-sm text-[#22b162]"
        >
          Request another code
        </button>
      )}
    </form>
  );
}
export default function WalletCheckoutPage() {
  const { orderId = "" } = useParams(),
    navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth.accessToken),
    userId = walletUserId(token);
  const order = useWalletOrderQuery(
    { userId, orderId },
    { skip: !userId, refetchOnMountOrArgChange: true },
  );
  const wallet = useWalletStateQuery(userId, {
    skip: !userId,
    refetchOnMountOrArgChange: true,
  });
  const [pin, setPin] = useState(""),
    [error, setError] = useState(""),
    [paidAmount, setPaidAmount] = useState<number>();
  const [pay, payment] = usePayWalletMutation(),
    requestId = useRef(crypto.randomUUID()),
    lock = useRef(false);
  const paid = paidAmount !== undefined || order.data?.paymentStatus === "paid",
    total =
      paidAmount ??
      (paid
        ? (order.data?.walletPaidTotal ?? order.data?.originalTotal)
        : order.data?.total) ??
      0;
  return (
    <CommerceLayout>
      <main className="commerce-design">
        <button
          onClick={() =>
            navigate(
              order.data?.invoices[0]
                ? `/invoices/${order.data.invoices[0].id}`
                : "/cart",
            )
          }
          className="commerce-back text-xs"
        >
          <ChevronLeft size={18} />
          {paid ? "CHECKOUT" : "WALLET PAYMENT"}
        </button>
        {!userId ? (
          <p className="my-12">
            Sign in to use your wallet.{" "}
            <Link to="/auth/login" className="text-[#22b162]">
              Sign in
            </Link>
          </p>
        ) : order.isLoading || wallet.isLoading ? (
          <p role="status" className="my-12">
            Loading wallet…
          </p>
        ) : order.isError || wallet.isError || !order.data || !wallet.data ? (
          <div role="alert" className="my-12">
            Unable to load this order or wallet.{" "}
            <button
              onClick={() => {
                void order.refetch();
                void wallet.refetch();
              }}
              className="text-[#22b162]"
            >
              Retry
            </button>
          </div>
        ) : paid ? (
          <>
            <div className="mt-12 text-center">
              <div className="mx-auto grid h-40 w-40 place-items-center rounded-full border-4 border-[#40d984] bg-[#22b162]">
                <Check size={40} color="white" strokeWidth={1.5} />
              </div>
              <h1 className="mt-9 text-[28px] font-medium">
                Payment successful!
              </h1>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-500">
                Your order is confirmed. Thank you for shopping with us.
              </p>
            </div>
            <section className="mt-6 rounded-[20px] bg-[#f8f8f8] p-5">
              <p className="text-gray-400">Amount paid</p>
              <strong className="mt-1 block text-2xl">
                {formatNaira(total)}
              </strong>
              <div className="my-5 border-t border-gray-200" />
              <div className="flex justify-between">
                <span className="text-gray-400">Payment Method</span>
                <span className="flex items-center gap-2">
                  <Wallet size={16} />{" "}
                  {order.data.paymentMethod === "wallet" ||
                  paidAmount !== undefined
                    ? "Wallet"
                    : "Invoice payment"}
                </span>
              </div>
              <div className="mt-4 flex justify-between">
                <span className="text-gray-400">Status</span>
                <span className="text-[#22b162]">● Paid</span>
              </div>
            </section>
            <p className="mb-3 mt-8">Delivery to</p>
            <div className="flex items-center gap-3 rounded-2xl bg-[#f3faf6] p-5">
              <MapPin size={17} className="text-gray-400" />
              {order.data.deliveryAddress}
            </div>
            <div className="commerce-center-actions">
              <Link
                to="/vendors"
                className="py-2 text-center font-semibold text-[#22b162]"
              >
                Continue shopping
              </Link>
              <Link className="commerce-primary" to={`/orders/${orderId}`}>
                View order
              </Link>
            </div>
          </>
        ) : (
          <>
            <section className="commerce-panel mt-9">
              <h1 className="flex items-center gap-4 py-4 text-lg font-bold">
                <Wallet size={20} />
                Paying from Wallet
              </h1>
              <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-5 font-bold">
                <span>Total Amount</span>
                <strong className="text-2xl text-[#22b162]">
                  {formatNaira(total)}
                </strong>
              </div>
              <p className="mt-6 text-center text-sm text-gray-500">
                Available balance: {formatNaira(wallet.data.availableBalance)}
              </p>
            </section>
            <section className="mx-auto my-14 w-full max-w-[470px] rounded-[24px] bg-white px-6 py-10 shadow-[0_12px_40px_#0000000c] sm:px-10">
              {!wallet.data.pinConfigured ? (
                <div>
                  <h2 className="text-2xl font-semibold">
                    Set up your wallet PIN
                  </h2>
                  <p className="mt-3 text-sm text-gray-500">
                    Create your PIN in settings, then return to authorize this
                    order.
                  </p>
                  <Link
                    className="commerce-primary mt-6 w-full"
                    to={`/profile/wallet-pin?returnTo=${encodeURIComponent(`/checkout/wallet/${orderId}`)}`}
                  >
                    Set wallet PIN
                  </Link>
                </div>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (lock.current) return;
                    lock.current = true;
                    setError("");
                    void (async () => {
                      try {
                        const result = await pay({
                          userId,
                          orderId,
                          pin,
                          expectedTotal: total,
                          requestId: requestId.current,
                        }).unwrap();
                        if (!result.paid)
                          throw new Error(
                            "Payment has not been confirmed. Review your order before trying again.",
                          );
                        setPaidAmount(result.total);
                        window.scrollTo(0, 0);
                      } catch (cause) {
                        setError(
                          getApiErrorMessage(
                            cause,
                            "Unable to authorize wallet payment.",
                          ),
                        );
                      } finally {
                        setPin("");
                        lock.current = false;
                      }
                    })();
                  }}
                >
                  <h2 className="text-center text-2xl font-semibold">
                    Enter your wallet PIN
                  </h2>
                  <p className="mt-3 text-center text-sm text-gray-500">
                    Authorize your payment of {formatNaira(total)}
                  </p>
                  <label className="relative mx-auto mt-7 block h-14 w-[252px]">
                    <span className="sr-only">Wallet PIN</span>
                    <input
                      autoFocus
                      aria-label="Wallet PIN"
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      value={pin}
                      onChange={(event) =>
                        setPin(event.target.value.replace(/\D/g, ""))
                      }
                      className="absolute inset-0 z-10 w-full opacity-0"
                    />
                    <span className="pointer-events-none flex gap-3">
                      {[0, 1, 2, 3].map((index) => (
                        <span
                          key={index}
                          className="grid h-14 w-14 place-items-center rounded-lg border border-[#22b162] bg-[#f4faf6] text-2xl"
                        >
                          {pin.length > index ? "●" : ""}
                        </span>
                      ))}
                    </span>
                  </label>
                  <button
                    type="button"
                    disabled={payment.isLoading}
                    onClick={() => {
                      setPin("");
                      navigate(
                        `/profile/wallet-pin?returnTo=${encodeURIComponent(`/checkout/wallet/${orderId}`)}`,
                      );
                    }}
                    className="mt-6 w-full text-center text-sm text-[#22b162]"
                  >
                    Forgot PIN?
                  </button>
                  <button
                    disabled={
                      pin.length !== 4 ||
                      payment.isLoading ||
                      wallet.data.availableBalance < total
                    }
                    className="commerce-primary mt-7 w-full rounded-full"
                  >
                    {payment.isLoading ? "Authorizing…" : "Confirm Payment"}
                  </button>
                  {wallet.data.availableBalance < total && (
                    <p className="mt-4 text-sm text-red-600">
                      Insufficient wallet balance. Choose another payment method
                      from your invoice.
                    </p>
                  )}
                </form>
              )}
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {error}
                </p>
              )}
            </section>
            <div className="commerce-notice mb-8">
              <LockKeyhole size={16} />
              Your PIN is private and secure
            </div>
          </>
        )}
      </main>
    </CommerceLayout>
  );
}
