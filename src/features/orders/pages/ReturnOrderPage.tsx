import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useCreateReturnMutation } from "../../../api/commerce.api";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { CommerceBreadcrumb } from "../../../shared/components/CommerceBreadcrumb";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import { RETURN_REASONS } from "../../checkout/constants/checkout";
import type { ReturnReason } from "../../checkout/types/checkout";
import { IssueSelect } from "../components/IssueSelect";
import { OrderItemRows } from "../components/OrderItemRows";
import { useOrderPreview } from "../useOrderPreview";

export default function ReturnOrderPage() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const {
    order,
    isLoading: orderLoading,
    error: orderError,
  } = useOrderPreview(orderId);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [reason, setReason] = useState<ReturnReason | null>(null);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [createReturn, { isLoading }] = useCreateReturnMutation();

  const submit = async () => {
    if (!order) return setError("This order is not available.");
    if (!selectedIds.length)
      return setError("Select at least one item to return.");
    if (!reason)
      return setError("Select an issue type so the seller knows how to help.");
    if (reason.startsWith("Other") && !description.trim())
      return setError(
        "Please describe what happened before submitting the return.",
      );
    setError(null);
    try {
      await createReturn({
        orderId: order.id,
        description: description.trim(),
        reason,
        items: order.items
          .filter((item) => selectedIds.includes(item.id))
          .map((item) => ({
            itemId: item.id,
            productId: item.productId,
            quantity: item.quantity,
          })),
      }).unwrap();
      navigate(`/orders/${order.id}`, {
        replace: true,
        state: { notice: "Your return request has been sent." },
      });
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not submit the return right now. Your details are still here—please try again.",
        ),
      );
    }
  };

  if (orderLoading || orderError || !order) {
    return (
      <CommerceLayout>
        <main
          className="mx-auto max-w-3xl px-5 py-16 text-center"
          role="status"
        >
          {orderLoading ? (
            <LoadingSkeleton variant="list" label="Loading order" />
          ) : orderError ? (
            "We could not load this order."
          ) : (
            "Order not found."
          )}
        </main>
      </CommerceLayout>
    );
  }

  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        <CommerceBreadcrumb
          items={[
            { label: "Cart", to: "/cart?tab=completed" },
            { label: "View", to: `/orders/${order.id}` },
            { label: "Return" },
          ]}
        />
        <div className="mt-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">What would you return?</h1>
            <p className="mt-5 text-sm font-semibold">Your Items</p>
          </div>
          <p className="self-end text-sm font-semibold">ID {order.id}</p>
        </div>
        <div className="mt-5">
          <OrderItemRows
            items={order.items}
            selectable
            selectedIds={selectedIds}
            onToggle={(id) => {
              setSelectedIds((current) =>
                current.includes(id)
                  ? current.filter((entry) => entry !== id)
                  : [...current, id],
              );
              setError(null);
            }}
          />
        </div>
        <p className="mt-8 rounded-xl bg-[#effaf4] px-4 py-4 text-xs leading-5 text-[#4d6659]">
          You can return one or more items from this order. Each item will go
          through the same return process.
        </p>
        <div className="mt-6">
          <label className="mb-2 block text-xs font-medium">Issue type</label>
          <IssueSelect
            label="Select issue type"
            options={RETURN_REASONS}
            value={reason}
            onChange={(value) => {
              setReason(value);
              setError(null);
            }}
          />
        </div>
        <label className="mt-5 block text-xs font-medium">
          Description
          <textarea
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setError(null);
            }}
            maxLength={800}
            placeholder="Describe the issue with this item..."
            className="mt-2 min-h-40 w-full resize-y rounded-lg bg-[#fafafa] p-4 text-sm outline-none focus:ring-2 focus:ring-green-100"
          />
        </label>
        {error ? <ErrorMessage message={error} /> : null}
        <div className="mt-9 flex justify-center">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void submit()}
            className="h-12 w-full max-w-xs rounded-xl bg-[#24b56a] text-sm font-semibold text-white disabled:bg-[#aadbc0]"
          >
            {isLoading ? (
              <LoadingSkeleton variant="inline" label="Submitting return" />
            ) : (
              "Submit"
            )}
          </button>
        </div>
      </main>
    </CommerceLayout>
  );
}
