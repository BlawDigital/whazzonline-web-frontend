import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../app/hooks";
import { messagingApi } from "../../api/messaging.api";
import {
  useInvoiceProductsQuery,
  useSendChatInvoiceMutation,
  storeInvoices,
} from "./invoiceApi";
import { formatNaira } from "../checkout/utils/currency";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
export function SendInvoiceDialog({
  conversationId,
  onClose,
}: {
  conversationId: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    requestId = useRef(crypto.randomUUID());
  const { data: products = [] } = useInvoiceProductsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [lines, setLines] = useState([{ productId: "", quantity: 1 }]),
    [address, setAddress] = useState("Arrange delivery with merchant"),
    [fee, setFee] = useState(0),
    [error, setError] = useState("");
  const [send, { isLoading }] = useSendChatInvoiceMutation();
  const dispatch = useAppDispatch(),
    navigate = useNavigate();
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      onCancel={() => {
        if (!isLoading) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-auto rounded-2xl border-0 bg-white p-6 shadow-xl backdrop:bg-black/45"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Send merchant invoice</h2>
        <button
          disabled={isLoading}
          onClick={onClose}
          aria-label="Close invoice"
        >
          <X size={20} />
        </button>
      </div>
      <p className="mt-3 text-xs leading-5 text-gray-500">
        Choose products for this buyer. Your bank details are attached
        automatically.
      </p>
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (isLoading) return;
          setError("");
          void send({
            conversationId,
            requestId: requestId.current,
            items: lines,
            deliveryAddress: address,
            deliveryFee: fee,
          })
            .unwrap()
            .then((batch) => {
              storeInvoices(batch);
              dispatch(
                messagingApi.util.invalidateTags(["Messages", "Conversations"]),
              );
              onClose();
              navigate(`/invoices/${batch.invoices[0].id}`);
            })
            .catch((e) =>
              setError(
                getApiErrorMessage(
                  e,
                  "Invoice could not be sent. Check bank details and stock, then retry.",
                ),
              ),
            );
        }}
      >
        {lines.map((line, index) => (
          <div key={index} className="flex gap-2">
            <select
              required
              aria-label={`Product ${index + 1}`}
              value={line.productId}
              onChange={(e) =>
                setLines((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, productId: e.target.value } : item,
                  ),
                )
              }
              className="min-w-0 flex-1 rounded-lg border border-gray-200 p-3 text-xs"
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id} disabled={!p.quantity}>
                  {p.name} · {formatNaira(p.unitPrice)}
                </option>
              ))}
            </select>
            <input
              required
              aria-label={`Quantity ${index + 1}`}
              type="number"
              min={1}
              max={10000}
              value={line.quantity}
              onChange={(e) =>
                setLines((current) =>
                  current.map((item, i) =>
                    i === index
                      ? { ...item, quantity: Number(e.target.value) }
                      : item,
                  ),
                )
              }
              className="w-20 rounded-lg border border-gray-200 p-3 text-sm"
            />
            {lines.length > 1 && (
              <button
                type="button"
                aria-label="Remove item"
                onClick={() =>
                  setLines((current) => current.filter((_, i) => i !== index))
                }
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          disabled={lines.length >= 50}
          onClick={() =>
            setLines((current) => [...current, { productId: "", quantity: 1 }])
          }
          className="text-xs text-[#21b163]"
        >
          + Add product
        </button>
        <label className="block text-xs text-gray-500">
          Delivery arrangement
          <input
            required
            minLength={3}
            maxLength={500}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-2 w-full rounded-lg border border-gray-200 p-3 text-sm"
          />
        </label>
        <label className="block text-xs text-gray-500">
          Agreed delivery fee (₦)
          <input
            required
            type="number"
            min={0}
            max={10000000}
            value={fee}
            onChange={(e) => setFee(Number(e.target.value))}
            className="mt-2 w-full rounded-lg border border-gray-200 p-3 text-sm"
          />
        </label>
        {error && (
          <p role="alert" className="text-xs text-red-500">
            {error}
          </p>
        )}
        <button
          disabled={isLoading}
          className="w-full rounded-full bg-[#21b163] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          {isLoading ? "Sending invoice…" : "Send invoice"}
        </button>
      </form>
    </dialog>,
    document.body,
  );
}
