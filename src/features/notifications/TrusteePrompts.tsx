import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useAddTrusteeMutation, useGetCartQuery } from "../../api/commerce.api";
import { MediaImage } from "../../shared/media/MediaImage";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
import { sellerRequest } from "../seller/api/sellerApi";
import { orderReference } from "../orders/orderPresentation";
import { notificationTime } from "./notificationModel";
import {
  pendingTrustees,
  TRUSTEE_REASON,
  type TrusteePrompt,
} from "./pendingTrustees";
import "./trusteePrompts.css";

function MerchantIdentity({
  prompt,
  token,
}: {
  prompt: TrusteePrompt;
  token: string;
}) {
  const [logo, setLogo] = useState<string>();
  useEffect(() => {
    const abort = new AbortController();
    void sellerRequest<{ profile: { logoUrl?: string; avatarUrl?: string } }>(
      `/vendors/${encodeURIComponent(prompt.merchantId)}/storefront`,
      token,
      "GET",
      undefined,
      abort.signal,
    )
      .then((data) => {
        if (!abort.signal.aborted)
          setLogo(data.profile.logoUrl || data.profile.avatarUrl);
      })
      .catch(() => {});
    return () => abort.abort();
  }, [prompt.merchantId, token]);
  return (
    <Link
      to={`/vendors/${encodeURIComponent(prompt.merchantId)}`}
      className="flex items-center gap-4 text-right"
    >
      <span>
        <strong className="block text-sm font-semibold">
          {prompt.merchantName}
        </strong>
        <span className="block text-[10px] font-medium leading-3">
          MERCHANT
        </span>
      </span>
      <MediaImage
        src={logo}
        kind="avatar"
        alt=""
        className="h-11 w-11 shrink-0 rounded-full object-cover"
      />
    </Link>
  );
}

export function TrusteePrompts({ token }: { token: string }) {
  const {
    data,
    error: loadError,
    refetch,
  } = useGetCartQuery(undefined, {
    skip: !token,
    pollingInterval: 15000,
    refetchOnFocus: true,
  });
  const prompts = pendingTrustees([
    ...(data?.completedOrders ?? []),
    ...(data?.ongoingOrders ?? []),
  ]);
  const [selected, setSelected] = useState<string>();
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false),
    [interacting, setInteracting] = useState(false);
  const [added, setAdded] = useState<TrusteePrompt>(),
    [error, setError] = useState("");
  const [later, setLater] = useState(false);
  const [submit, { isLoading: saving }] = useAddTrusteeMutation();
  const lock = useRef(false),
    touch = useRef<number | undefined>(undefined);
  const index = Math.max(
    0,
    prompts.findIndex((prompt) => prompt.key === selected),
  );
  const current = added ?? prompts[index];
  const movement = useRef<(delta: number) => void>(() => {});
  useEffect(() => {
    movement.current = (delta) => {
      if (lock.current || added || prompts.length < 2) return;
      setDirection(delta);
      setError("");
      setLater(false);
      setSelected(
        prompts[(index + delta + prompts.length) % prompts.length].key,
      );
    };
  });
  useEffect(() => {
    if (paused || interacting || saving || added || prompts.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) movement.current(1);
    }, 8000);
    return () => clearInterval(timer);
  }, [paused, interacting, saving, added, prompts.length]);
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => {
      setAdded(undefined);
    }, 1200);
    return () => clearTimeout(timer);
  }, [added]);
  async function add() {
    if (!current || lock.current || added) return;
    const prompt = current;
    lock.current = true;
    setError("");
    try {
      await submit({
        orderId: prompt.orderId,
        vendorId: prompt.merchantId,
        reason: TRUSTEE_REASON,
      }).unwrap();
      setAdded(prompt);
      setSelected(prompts[(index + 1) % prompts.length]?.key);
      window.dispatchEvent(new Event("whazz-notifications-changed"));
    } catch (cause) {
      setError(
        getApiErrorMessage(
          cause,
          "Unable to add this merchant as a trustee. Please try again.",
        ),
      );
    } finally {
      lock.current = false;
    }
  }
  if (!token) return null;
  if (loadError && !data)
    return (
      <div
        role="alert"
        className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
      >
        We couldn’t load your delivery reminders.{" "}
        <button className="underline" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  if (!current) return null;
  return (
    <section
      aria-label="Merchants to add as trustees"
      aria-roledescription={prompts.length > 1 ? "carousel" : undefined}
      className="trustee-prompts relative overflow-hidden rounded-[17px] border border-[#22b162] bg-[#f3faf6]"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setInteracting(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          movement.current(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onTouchStart={(event) => {
        touch.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touch.current !== undefined) {
          const delta = event.changedTouches[0].clientX - touch.current;
          if (Math.abs(delta) > 60) movement.current(delta > 0 ? -1 : 1);
        }
        touch.current = undefined;
      }}
    >
      <article
        key={`${current.key}:${!!added}`}
        className={`trustee-prompt ${direction < 0 ? "trustee-prompt-back" : ""} grid gap-x-4 gap-y-5 px-5 py-7 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-y-8 sm:px-9 sm:py-8`}
        aria-roledescription="slide"
      >
        <span className="row-start-1 grid h-11 w-11 place-items-center rounded-full bg-[#22b162] text-white">
          <Check size={32} strokeWidth={4} />
        </span>
        <div className="min-w-0 sm:col-start-2 sm:row-start-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold sm:text-[22px]">
              Order received successfully
            </h2>
            <time
              className="text-xs text-[#999]"
              dateTime={current.confirmedAt}
            >
              {notificationTime(current.confirmedAt)}
            </time>
          </div>
          <p className="mt-2 max-w-[720px] text-sm leading-snug sm:text-[18px]">
            You’ve confirmed that your order from {current.merchantName} has
            arrived.
            <br className="hidden sm:block" /> Would you like to add this
            merchant as a trustee for future transactions?
          </p>
          <p className="mt-3 text-xs text-[#737373] sm:text-[13px]">
            Trustees are merchants you choose to build trusted trading
            relationships with.
          </p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-5 sm:col-start-2">
          <MerchantIdentity
            key={current.merchantId}
            prompt={current}
            token={token}
          />
          <Link
            to={`/orders/${encodeURIComponent(current.orderId)}`}
            className="border-l border-gray-200 py-3 pl-4 text-xs text-[#606060] sm:text-sm"
          >
            Order #{orderReference(current.orderId)}
          </Link>
          <div className="flex items-center gap-6 sm:ml-auto sm:gap-8">
            <button
              disabled={saving || !!added}
              onClick={() => void add()}
              className="min-h-11 rounded-lg bg-[#22b162] px-5 text-sm font-medium text-white disabled:bg-[#b9e5cc] disabled:text-[#819c8c]"
            >
              {saving
                ? "Adding…"
                : added
                  ? "Added as Trustee"
                  : "Add as Trustee"}
            </button>
            <button
              disabled={saving || !!added}
              onClick={() => {
                setLater(true);
                movement.current(1);
              }}
              className="py-3 text-sm text-[#929292] disabled:opacity-50"
            >
              Maybe Later
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-start-2">
            {error}
          </p>
        )}
        {added && (
          <p role="status" className="sr-only">
            {current.merchantName} added as a trustee.
          </p>
        )}
        {later && (
          <p role="status" className="sr-only">
            This reminder will stay here until you add the merchant.
          </p>
        )}
      </article>
      {prompts.length > 1 && !added && (
        <div className="absolute right-4 top-3 flex items-center gap-1 sm:bottom-1 sm:top-auto">
          <span className="sr-only">
            Merchant {index + 1} of {prompts.length}
          </span>
          <button
            aria-label="Previous merchant"
            disabled={saving}
            onClick={() => movement.current(-1)}
            className="rounded-full p-1.5 text-[#737373] hover:bg-green-100"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            aria-label={
              paused ? "Resume merchant reminders" : "Pause merchant reminders"
            }
            onClick={() => setPaused((value) => !value)}
            className="rounded-full p-1.5 text-[#737373] hover:bg-green-100"
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
          <button
            aria-label="Next merchant"
            disabled={saving}
            onClick={() => movement.current(1)}
            className="rounded-full p-1.5 text-[#737373] hover:bg-green-100"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </section>
  );
}
