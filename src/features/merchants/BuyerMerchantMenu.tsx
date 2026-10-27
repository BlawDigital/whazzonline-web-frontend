import { useEffect, useId, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  MessageCircle,
  MoreHorizontal,
  Share2,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { sellerRequest } from "../seller/api/sellerApi";

export function BuyerMerchantMenu({
  merchantId,
  name,
  actions = false,
}: {
  merchantId: string;
  name: string;
  actions?: boolean;
}) {
  const token = useAppSelector((state) => state.auth.accessToken) ?? "";
  return (
    <BuyerMerchantMenuContent
      key={`${merchantId}:${token}`}
      merchantId={merchantId}
      name={name}
      token={token}
      actions={actions}
    />
  );
}
function BuyerMerchantMenuContent({
  merchantId,
  name,
  token,
  actions,
}: {
  merchantId: string;
  name: string;
  token: string;
  actions: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const lock = useRef(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(!!token);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [fallback, setFallback] = useState("");
  const [position, setPosition] = useState({ left: 0, top: 0 });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let active = true;
    const sync = (event: Event) => {
      const detail = (
        event as CustomEvent<{ merchantId: string; saved: boolean }>
      ).detail;
      if (detail?.merchantId === merchantId) setSaved(detail.saved);
    };
    window.addEventListener("whazz:contact-updated", sync);
    if (token)
      sellerRequest<{ merchantIds: string[] }>("/merchants/contacts", token)
        .then((data) => {
          if (active) setSaved(data.merchantIds.includes(merchantId));
        })
        .catch(() => {
          if (active) {
            setLoadFailed(true);
            setMessage(
              "Unable to load saved contacts. Reopen this page to try again.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    return () => {
      active = false;
      window.removeEventListener("whazz:contact-updated", sync);
    };
  }, [merchantId, token]);
  function close() {
    menu.current?.hidePopover();
    trigger.current?.focus();
  }
  function signIn() {
    close();
    navigate("/auth/login", {
      state: { from: { pathname: location.pathname, search: location.search } },
    });
  }
  async function save() {
    if (!token) return signIn();
    if (lock.current || loading || loadFailed) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      await sellerRequest(
        `/merchants/${encodeURIComponent(merchantId)}/contact`,
        token,
        saved ? "DELETE" : "POST",
      );
      setSaved(!saved);
      window.dispatchEvent(
        new CustomEvent("whazz:contact-updated", {
          detail: { merchantId, saved: !saved },
        }),
      );
      setMessage(
        saved
          ? "Merchant removed from saved contacts."
          : "Merchant saved to your contacts.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save this merchant. Try again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function share() {
    const url = new URL(
      `/vendors/${encodeURIComponent(merchantId)}`,
      window.location.origin,
    ).href;
    setMessage("");
    setFallback("");
    try {
      if (navigator.share) await navigator.share({ title: name, url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setMessage("Store link copied.");
      } else setFallback(url);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setFallback(url);
    }
  }
  if (actions)
    return (
      <div className="mt-4">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading || busy || loadFailed}
            onClick={() => void save()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#22b162] px-5 text-xs font-medium text-[#168a4c] disabled:opacity-50"
          >
            {saved ? <Check size={16} /> : <Bookmark size={16} />}
            {loading
              ? "Loading contact…"
              : busy
                ? "Saving…"
                : saved
                  ? "Merchant saved"
                  : "Save merchant contact"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!token) return signIn();
              navigate(`/chat/vendor/${encodeURIComponent(merchantId)}`);
            }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#22b162] px-5 text-xs font-medium text-white"
          >
            <MessageCircle size={16} />
            Message merchant
          </button>
        </div>
        {message && (
          <p role="status" className="mt-2 text-xs text-gray-600">
            {message}
          </p>
        )}
      </div>
    );
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={`More options for ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        popoverTarget={id}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setPosition({
            left: Math.max(12, Math.min(rect.left, window.innerWidth - 190)),
            top: Math.max(
              12,
              Math.min(rect.bottom - 8, window.innerHeight - 260),
            ),
          });
        }}
        className="grid h-10 w-10 place-items-center rounded-full bg-[#075b52] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-600"
      >
        <MoreHorizontal size={21} />
      </button>
      <div
        ref={menu}
        id={id}
        popover="auto"
        role="menu"
        aria-label="Merchant options"
        style={position}
        onToggle={(event) => {
          const visible =
            (event.nativeEvent as ToggleEvent).newState === "open";
          setOpen(visible);
          if (visible)
            menu.current
              ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
              ?.focus();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") return close();
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
            return;
          event.preventDefault();
          const items = Array.from(
            menu.current?.querySelectorAll<HTMLButtonElement>(
              '[role="menuitem"]:not(:disabled)',
            ) ?? [],
          );
          const index = items.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          items[
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? items.length - 1
                : (index +
                    (event.key === "ArrowDown" ? 1 : -1) +
                    items.length) %
                  items.length
          ]?.focus();
        }}
        className="fixed inset-auto m-0 w-[178px] rounded-[10px] border border-[#eeeeee] bg-white px-[15px] pb-[15px] pt-2 text-[12px] text-[#272727] shadow-sm [&_button[role=menuitem]]:flex [&_button[role=menuitem]]:w-full [&_button[role=menuitem]]:items-center [&_button[role=menuitem]]:gap-2 [&_button[role=menuitem]]:py-[11px] [&_button[role=menuitem]]:text-left [&_button[role=menuitem]:hover]:text-green-700 [&_button:focus-visible]:outline-green-600"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close merchant options"
          className="ml-auto grid h-7 w-7 place-items-center"
        >
          <X size={18} />
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            if (!token) return signIn();
            close();
            navigate(`/chat/vendor/${encodeURIComponent(merchantId)}`);
          }}
        >
          <MessageCircle size={15} />
          Send message
        </button>
        <button
          type="button"
          role="menuitem"
          disabled={loading || busy || loadFailed}
          onClick={() => void save()}
          className="border-y border-[#f2f2f2] disabled:opacity-50"
        >
          {saved ? <Check size={15} /> : <Bookmark size={15} />}{" "}
          {loading ? "Loading…" : busy ? "Saving…" : saved ? "Saved" : "Save"}
        </button>
        <button type="button" role="menuitem" onClick={() => void share()}>
          <Share2 size={15} />
          Share
        </button>
        {message && (
          <p role="status" className="mt-2 text-[11px] leading-4">
            {message}
          </p>
        )}
        {fallback && (
          <label className="mt-2 block text-[11px]">
            Copy store link
            <input
              readOnly
              aria-label="Store link"
              value={fallback}
              onFocus={(event) => event.target.select()}
              className="mt-1 w-full rounded border p-1"
            />
          </label>
        )}
      </div>
    </>
  );
}
