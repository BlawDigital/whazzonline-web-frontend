import {
  Check,
  ChevronLeft,
  Info,
  Mail,
  MessageSquare,
  Pencil,
  Send,
  UserRound,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useGetCheckoutQuoteQuery } from "../../api/commerce.api";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
import { MediaImage } from "../../shared/media/MediaImage";
import { formatNaira } from "../checkout/utils/currency";
import { OrderSummaryCard } from "../checkout/components/OrderSummaryCard";
import {
  useCreateMerchantOrderMutation,
  useInvoiceBuyerQuery,
  useOrderProductsQuery,
  type InvoiceBuyer,
  type MerchantOrderResult,
  type MerchantOrderRequest,
} from "./merchantOrderApi";
import {
  invoiceSelection,
  variantOptions,
  type InvoiceSelection,
} from "./merchantOrder";
import { storeInvoices } from "./invoiceApi";
import "../checkout/commerceDesign.css";
export default function CreateMerchantOrderPage() {
  const [params] = useSearchParams(),
    conversationId = params.get("conversation") ?? undefined;
  const catalog = useOrderProductsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const chatBuyer = useInvoiceBuyerQuery(conversationId ?? "", {
    skip: !conversationId,
  });
  const [selection, setSelection] = useState<InvoiceSelection>({}),
    [step, setStep] = useState(0),
    [category, setCategory] = useState("All products");
  const [buyerInput, setBuyerInput] = useState<InvoiceBuyer>(),
    buyer = buyerInput ??
      chatBuyer.data ?? { name: "", email: "", phone: "", userId: "" };
  const [channels, setChannels] = useState<("sms" | "email")[]>([
    "sms",
    "email",
  ]);
  const [address, setAddress] = useState("Arrange delivery with merchant"),
    [fee, setFee] = useState(0),
    [error, setError] = useState("");
  const [sent, setSent] = useState<MerchantOrderResult>();
  const [recovering, setRecovering] = useState(false);
  const [create, sending] = useCreateMerchantOrderMutation();
  const attempt = useRef<
      | { signature: string; requestId: string; guestAccessToken: string }
      | undefined
    >(undefined),
    lock = useRef(false);
  const lastPayload = useRef<MerchantOrderRequest | null>(null);
  const selected = invoiceSelection(catalog.data ?? [], selection);
  const quote = useGetCheckoutQuoteQuery(
    {
      items: selected.map(({ productId, quantity }) => ({
        productId,
        quantity,
      })),
      deliveryAddress: address,
      deliveryFee: fee,
    },
    {
      skip:
        !selected.length ||
        !Number.isSafeInteger(fee) ||
        fee < 0 ||
        selected.some((line) => !line.quantity),
      pollingInterval: 30000,
      refetchOnFocus: true,
    },
  );
  const validProducts =
    selected.length > 0 &&
    selected.length <= 50 &&
    selected.every(
      (line) =>
        line.quantity > 0 &&
        line.quantity <= line.available &&
        (!line.requiresVariant ||
          Object.keys(line.selectedVariants).length > 0),
    );
  const validBuyer =
    buyer.name.trim().length >= 2 &&
    channels.length > 0 &&
    (!channels.includes("email") ||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email?.trim() ?? "")) &&
    (!channels.includes("sms") ||
      (buyer.phone?.replace(/\D/g, "").length ?? 0) >= 8) &&
    (!buyer.userId ||
      /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(buyer.userId)) &&
    address.trim().length >= 3 &&
    Number.isSafeInteger(fee) &&
    fee >= 0;
  function go(next: number) {
    setStep(next);
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  async function send() {
    if (
      lock.current ||
      (!lastPayload.current &&
        (!quote.currentData || !validProducts || !validBuyer))
    )
      return;
    lock.current = true;
    setError("");
    try {
      const body = {
        buyer: {
          name: buyer.name.trim(),
          ...(buyer.phone?.trim() ? { phone: buyer.phone.trim() } : {}),
          ...(buyer.email?.trim() ? { email: buyer.email.trim() } : {}),
          ...(buyer.userId?.trim() ? { userId: buyer.userId.trim() } : {}),
        },
        channels,
        deliveryAddress: address.trim(),
        deliveryFee: fee,
        items: selected.map(({ productId, quantity, selectedVariants }) => ({
          productId,
          quantity,
          selectedVariants,
        })),
        ...(conversationId ? { conversationId } : {}),
      };
      const signature = JSON.stringify(body);
      if (attempt.current?.signature !== signature)
        attempt.current = {
          signature,
          requestId: crypto.randomUUID(),
          guestAccessToken: Array.from(
            crypto.getRandomValues(new Uint8Array(32)),
            (byte) => byte.toString(16).padStart(2, "0"),
          ).join(""),
        };
      const payload =
        lastPayload.current ??
        ({
          ...body,
          requestId: attempt.current.requestId,
          guestAccessToken: attempt.current.guestAccessToken,
        } as MerchantOrderRequest);
      lastPayload.current = payload;
      setRecovering(true);
      const result = await create(payload).unwrap();
      // Keep the attempt private in memory; the seller's own authenticated invoice requires no guest token.
      storeInvoices({ ...result, guestAccessToken: undefined });
      setSent(result);
      window.scrollTo(0, 0);
    } catch (cause) {
      const status = (cause as { status?: number })?.status;
      if (
        typeof status === "number" &&
        status >= 400 &&
        status < 500 &&
        status !== 408 &&
        status !== 429
      ) {
        lastPayload.current = null;
        attempt.current = undefined;
        setRecovering(false);
      }
      setError(
        getApiErrorMessage(cause, "Unable to send this invoice. Please retry."),
      );
    } finally {
      lock.current = false;
    }
  }
  const allSent =
    sent &&
    sent.deliveries.length > 0 &&
    sent.deliveries.every((delivery) => delivery.status === "SENT");
  const productPicker = (
    <>
      <div className="mb-10 mt-10">
        <h3 className="text-lg font-semibold">Product type</h3>
        <select
          aria-label="Product type"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="mt-5 rounded-full bg-[#f3faf6] px-5 py-2 text-[#22b162]"
        >
          <option>All products</option>
          {[...new Set(catalog.data?.map((product) => product.category))].map(
            (value) => (
              <option key={value}>{value}</option>
            ),
          )}
        </select>
      </div>
      <div className="mb-8 flex justify-between">
        <h3 className="text-lg font-semibold">Your products</h3>
        <span className="text-xs font-semibold text-[#22b162]">
          {selected.length} Selected
        </span>
      </div>
      <div className="commerce-columns">
        <section>
          {catalog.isLoading ? (
            <p role="status">Loading products…</p>
          ) : catalog.isError ? (
            <p role="alert">
              Unable to load products.{" "}
              <button
                onClick={() => void catalog.refetch()}
                className="text-[#22b162]"
              >
                Retry
              </button>
            </p>
          ) : !catalog.data?.length ? (
            <p className="py-10 text-gray-500">
              Add active products to your shop before creating an order.
            </p>
          ) : (
            catalog.data
              .filter(
                (product) =>
                  category === "All products" || product.category === category,
              )
              .map((product) => {
                const choice = selection[product.id],
                  options = variantOptions(product),
                  available = Math.min(
                    product.quantity,
                    choice?.variant === undefined
                      ? product.quantity
                      : (options[choice.variant]?.quantity ?? 0),
                  );
                return (
                  <article key={product.id} className="commerce-product">
                    <MediaImage
                      src={product.imageUrls[0]}
                      alt={product.name}
                      kind="product"
                    />
                    <div className="min-w-0">
                      <label className="flex cursor-pointer items-center gap-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${product.name}`}
                          className="h-4 w-4 accent-[#22b162]"
                          disabled={!product.quantity}
                          checked={!!choice}
                          onChange={() =>
                            setSelection((current) => {
                              const next = { ...current };
                              if (next[product.id]) delete next[product.id];
                              else next[product.id] = { quantity: 1 };
                              return next;
                            })
                          }
                        />
                        <h3>{product.name}</h3>
                      </label>
                      <p>
                        {product.category} · {product.quantity} in stock
                      </p>
                      {!!options.length && choice && (
                        <select
                          aria-label={`${product.name} variant`}
                          value={choice.variant ?? ""}
                          onChange={(event) =>
                            setSelection((current) => ({
                              ...current,
                              [product.id]: {
                                quantity: Math.min(
                                  choice.quantity,
                                  options[Number(event.target.value)].quantity,
                                ),
                                variant: Number(event.target.value),
                              },
                            }))
                          }
                          className="mt-3 w-full max-w-xs rounded-lg border border-gray-100 p-2 text-sm"
                        >
                          <option value="" disabled>
                            Choose variant
                          </option>
                          {options.map((option, index) => (
                            <option
                              disabled={option.quantity < 1}
                              value={index}
                              key={index}
                            >
                              {option.label} · {option.quantity} available
                            </option>
                          ))}
                        </select>
                      )}
                      {choice && (
                        <div className="commerce-quantity">
                          <button
                            aria-label={`Decrease ${product.name} quantity`}
                            onClick={() =>
                              setSelection((current) => ({
                                ...current,
                                [product.id]: {
                                  ...choice,
                                  quantity: Math.max(1, choice.quantity - 1),
                                },
                              }))
                            }
                          >
                            −
                          </button>
                          <input
                            aria-label={`${product.name} quantity`}
                            type="number"
                            min={1}
                            max={available}
                            value={choice.quantity}
                            onChange={(event) =>
                              setSelection((current) => ({
                                ...current,
                                [product.id]: {
                                  ...choice,
                                  quantity: Number(event.target.value),
                                },
                              }))
                            }
                          />
                          <button
                            disabled={choice.quantity >= available}
                            aria-label={`Increase ${product.name} quantity`}
                            onClick={() =>
                              setSelection((current) => ({
                                ...current,
                                [product.id]: {
                                  ...choice,
                                  quantity: choice.quantity + 1,
                                },
                              }))
                            }
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="commerce-product-price">
                      {formatNaira(product.unitPrice)}
                      {choice && (
                        <button
                          className="mt-10 block rounded-xl border border-gray-100 px-5 py-3 text-xs font-normal text-red-500"
                          onClick={() =>
                            setSelection((current) => {
                              const next = { ...current };
                              delete next[product.id];
                              return next;
                            })
                          }
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
          )}
        </section>
        <OrderSummaryCard
          itemCount={selected.reduce((sum, item) => sum + item.quantity, 0)}
          subtotal={selected.reduce(
            (sum, item) => sum + item.quantity * item.unitPrice,
            0,
          )}
          quote={quote.currentData}
        />
      </div>
    </>
  );
  return (
    <main className="commerce-design">
      <div className="flex items-center gap-2">
        {step > 0 && !sent ? (
          <button
            aria-label="Go back"
            disabled={sending.isLoading}
            onClick={() => go(step - 1)}
          >
            <ChevronLeft size={20} />
          </button>
        ) : (
          <Link aria-label="Back to orders" to="/seller/orders">
            <ChevronLeft size={20} />
          </Link>
        )}
        <h1 className="commerce-title">
          {sent
            ? allSent
              ? "Invoice Sent"
              : "Invoice delivery"
            : step === 2
              ? "Review Invoice"
              : "Create Order"}
        </h1>
      </div>
      {!sent && (
        <nav aria-label="Create order progress" className="commerce-steps">
          {["Products", "Buyer details", "Invoice"].map((label, index) => (
            <button
              key={label}
              disabled={index > step || sending.isLoading}
              aria-current={index === step ? "step" : undefined}
              onClick={() => go(index)}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
      {sent ? (
        <>
          <div className="mt-10 text-center">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#f3faf6]">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[#22b162]">
                <Check color="white" size={25} />
              </span>
            </div>
            <h2 className="mt-4 text-xl font-medium">
              {allSent
                ? `Invoice sent to ${sent.invoice.recipient.name.split(" ")[0]}`
                : "Invoice created"}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {allSent
                ? `Your buyer has been sent the invoice with a secure link to pay ${formatNaira(sent.invoice.total)}.`
                : "Your order is saved. Check the delivery status below; share the invoice link if delivery is unavailable."}
            </p>
          </div>
          <section className="mt-7 rounded-[20px] border border-gray-100 p-5">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gray-100">
                <UserRound size={22} />
              </span>
              <div>
                <h3 className="font-semibold">{sent.invoice.recipient.name}</h3>
                {sent.invoice.recipient.userId && (
                  <p className="mt-1 text-xs text-gray-400">
                    User ID: {sent.invoice.recipient.userId}
                  </p>
                )}
              </div>
            </div>
            {sent.deliveries.map((delivery) => (
              <div
                key={delivery.channel}
                className="mt-4 flex items-center gap-3"
              >
                {delivery.channel === "sms" ? (
                  <MessageSquare size={20} className="text-gray-500" />
                ) : (
                  <Mail size={20} className="text-gray-500" />
                )}
                <div>
                  <p className="text-[10px] text-gray-400">
                    {delivery.status === "SENT"
                      ? "SENT VIA"
                      : delivery.status === "FAILED"
                        ? "COULD NOT SEND VIA"
                        : "DELIVERY UNCONFIRMED VIA"}{" "}
                    {delivery.channel.toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs">{delivery.destination}</p>
                </div>
              </div>
            ))}
          </section>
          <div className="mb-4 mt-6 flex justify-between">
            <strong className="text-sm">{sent.invoice.number}</strong>
            <span className="rounded-full bg-gray-100 px-4 py-1 text-xs text-gray-500">
              ◷ Awaiting payment
            </span>
          </div>
          <section className="rounded-[20px] border border-gray-100 p-5">
            <h3 className="text-base font-medium">Order summary</h3>
            {sent.invoice.items.map((line, index) => (
              <p className="mt-3 text-xs text-gray-500" key={index}>
                {line.quantity} × {line.name}
                {line.selectedVariants &&
                Object.keys(line.selectedVariants).length
                  ? ` · ${Object.values(line.selectedVariants).join(" · ")}`
                  : ""}
              </p>
            ))}
            <div className="mt-4 flex justify-between border-t border-gray-100 pt-4">
              <span className="text-sm text-gray-500">Total amount</span>
              <strong className="text-xl">
                {formatNaira(sent.invoice.total)}
              </strong>
            </div>
          </section>
          <section className="mt-5 flex items-start gap-3 rounded-[20px] bg-[#f8f8f8] p-5">
            <Info size={18} className="text-[#22b162]" />
            <div>
              <h3 className="font-medium">What happens next?</h3>
              <p className="mt-1 text-xs text-gray-500">
                Your buyer can open the invoice to pay. You’ll be notified when
                payment is received; no payment has been collected yet.
              </p>
            </div>
          </section>
          <div className="commerce-center-actions">
            <Link
              className="commerce-primary"
              to={`/invoices/${sent.invoice.id}`}
            >
              View Invoice
            </Link>
            {!allSent && (
              <button
                disabled={sending.isLoading}
                onClick={() => void send()}
                className="commerce-secondary"
              >
                Retry failed delivery
              </button>
            )}
            <Link className="commerce-secondary" to="/seller/orders">
              Back to orders
            </Link>
          </div>
        </>
      ) : step === 0 ? (
        <>
          <h2 className="text-lg font-semibold">Select products</h2>
          <p className="mt-3 text-sm text-gray-400">
            Choose products, variants and quantities for your buyer’s order.
          </p>
          {productPicker}
        </>
      ) : step === 1 ? (
        <>
          <h2 className="text-lg font-semibold">Who is this order for?</h2>
          <p className="mt-3 text-sm text-gray-400">
            Enter your buyer’s details so they can receive the invoice and pay.
          </p>
          <div className="commerce-columns mt-12">
            <section>
              {chatBuyer.isError && (
                <p role="alert" className="text-red-600">
                  Unable to load this conversation’s buyer. Return to chat and
                  retry.
                </p>
              )}
              {(
                [
                  { key: "name", label: "Buyer name", type: "text" },
                  { key: "phone", label: "Phone number", type: "tel" },
                  { key: "email", label: "Email address", type: "email" },
                  { key: "userId", label: "User ID (optional)", type: "text" },
                ] as const
              ).map((field) => (
                <label className="commerce-field" key={field.key}>
                  {field.label}
                  <input
                    type={field.type}
                    autoComplete="off"
                    disabled={!!conversationId && field.key === "userId"}
                    maxLength={
                      field.key === "name"
                        ? 120
                        : field.key === "email"
                          ? 254
                          : field.key === "userId"
                            ? 36
                            : 30
                    }
                    value={buyer[field.key] ?? ""}
                    onChange={(event) =>
                      setBuyerInput({
                        ...buyer,
                        [field.key]: event.target.value,
                      })
                    }
                  />
                </label>
              ))}
              <p className="mt-2 text-xs text-gray-400">
                The buyer’s full Whazzonline account ID. Leave blank for a
                guest.
              </p>
              <label className="commerce-field">
                Delivery arrangement
                <input
                  value={address}
                  maxLength={500}
                  onChange={(event) => setAddress(event.target.value)}
                />
              </label>
              <label className="commerce-field">
                Delivery fee (NGN)
                <input
                  type="number"
                  min={0}
                  max={10000000}
                  value={fee}
                  onChange={(event) => setFee(Number(event.target.value))}
                />
              </label>
            </section>
            <OrderSummaryCard
              itemCount={selected.reduce((sum, line) => sum + line.quantity, 0)}
              subtotal={quote.currentData?.subtotal ?? 0}
              quote={quote.currentData}
            />
          </div>
        </>
      ) : (
        <>
          <div className="mb-5 flex justify-between">
            <h2 className="text-sm font-medium">Invoice preview</h2>
            <button
              className="flex items-center gap-2 text-xs text-[#22b162]"
              onClick={() => go(1)}
            >
              <Pencil size={14} /> Edit details
            </button>
          </div>
          <section className="rounded-[20px] border border-gray-100 p-5">
            <div className="flex justify-between">
              <h2 className="text-lg font-bold">INVOICE</h2>
              <span className="rounded-full bg-gray-100 px-4 py-1 text-xs text-gray-500">
                Not sent
              </span>
            </div>
            <p className="mt-4 text-xs text-gray-400">
              {new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}{" "}
              · Currency: NGN
            </p>
            <section className="my-5 rounded-xl bg-[#f8f8f8] p-4">
              <p className="text-[10px] text-gray-400">BILL TO</p>
              <strong className="mt-2 block text-xs">{buyer.name}</strong>
              {[
                buyer.phone,
                buyer.email,
                buyer.userId && `User ID: ${buyer.userId}`,
              ]
                .filter(Boolean)
                .map((value) => (
                  <p key={value} className="mt-2 text-xs text-gray-500">
                    {value}
                  </p>
                ))}
            </section>
            <h3 className="mb-2 text-sm font-medium">
              Order items ({selected.length})
            </h3>
            {selected.map((line) => {
              const amount =
                quote.currentData?.items
                  .filter((item) => item.productId === line.productId)
                  .reduce(
                    (sum, item) => sum + item.unitPrice * item.quantity,
                    0,
                  ) ?? line.unitPrice * line.quantity;
              return (
                <div
                  key={line.productId}
                  className="border-b border-gray-100 py-4"
                >
                  <h4 className="text-xs font-semibold">{line.name}</h4>
                  <p className="mt-2 text-xs text-gray-400">
                    {Object.values(line.selectedVariants).join(" · ")}
                  </p>
                  <div className="mt-3 flex justify-between text-xs">
                    <span className="text-gray-500">
                      Qty: {line.quantity} ×{" "}
                      {formatNaira(amount / line.quantity)}
                    </span>
                    <strong>{formatNaira(amount)}</strong>
                  </div>
                </div>
              );
            })}
            <div className="mt-5 flex justify-between text-xs text-gray-500">
              <span>
                Subtotal ·{" "}
                {selected.reduce((sum, line) => sum + line.quantity, 0)} items
              </span>
              <span>{formatNaira(quote.currentData?.subtotal ?? 0)}</span>
            </div>
            <div className="mt-4 flex justify-between text-xs text-gray-500">
              <span>Delivery fee</span>
              <span>{formatNaira(quote.currentData?.deliveryFee ?? 0)}</span>
            </div>
            <div className="mt-5 flex justify-between border-t border-gray-100 pt-4">
              <strong className="text-sm">Grand total</strong>
              <strong className="text-2xl">
                {formatNaira(quote.currentData?.total ?? 0)}
              </strong>
            </div>
          </section>
        </>
      )}
      {!sent && step > 0 && (
        <section className="mt-6">
          <h3 className="text-sm font-medium">Send invoice via</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(["sms", "email"] as const).map((channel) => (
              <label
                key={channel}
                className="flex items-center gap-3 rounded-lg bg-[#f3faf6] p-3 text-sm"
              >
                <input
                  type="checkbox"
                  checked={channels.includes(channel)}
                  onChange={() =>
                    setChannels((current) =>
                      current.includes(channel)
                        ? current.filter((value) => value !== channel)
                        : [...current, channel],
                    )
                  }
                  className="h-4 w-4 accent-[#22b162]"
                />
                {channel === "sms" ? "SMS" : "Email"}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            A secure payment link is included in each selected channel.
          </p>
          {step === 2 && (
            <div className="mt-5 flex gap-3 rounded-[20px] bg-[#f8f8f8] p-5">
              <Send size={20} className="text-[#22b162]" />
              <div>
                <h3 className="text-base font-medium">
                  Delivery by {channels.join(" & ")}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  The buyer will receive this invoice and a secure payment link
                  at the contact details shown above.
                </p>
              </div>
            </div>
          )}
        </section>
      )}
      {!sent && quote.error && (
        <p role="alert" className="mt-5 text-sm text-red-600">
          Unable to check current prices.{" "}
          <button onClick={() => void quote.refetch()} className="underline">
            Retry prices
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-600">
          {error}
        </p>
      )}
      {!!error && recovering && (
        <button
          disabled={sending.isLoading}
          onClick={() => void send()}
          className="commerce-secondary mt-4"
        >
          Retry original invoice request
        </button>
      )}
      {!sent && (
        <div className="commerce-center-actions">
          {step === 2 && (
            <p className="mb-3 text-xs text-gray-400">
              Sending requests payment only. This order remains pending until
              the buyer pays.
            </p>
          )}
          <button
            className="commerce-primary"
            disabled={
              sending.isLoading ||
              !quote.currentData ||
              !!quote.error ||
              !validProducts ||
              (step > 0 && !validBuyer) ||
              (!!conversationId && (chatBuyer.isLoading || chatBuyer.isError))
            }
            onClick={() => (step === 2 ? void send() : go(step + 1))}
          >
            {sending.isLoading
              ? "Sending…"
              : [
                  "Continue to buyer details",
                  "Generate Invoice",
                  "Send Invoice",
                ][step]}
          </button>
        </div>
      )}
    </main>
  );
}
