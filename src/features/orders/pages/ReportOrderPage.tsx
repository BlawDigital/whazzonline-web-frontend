import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useReportOrderIssueMutation } from "../../../api/commerce.api";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { CommerceBreadcrumb } from "../../../shared/components/CommerceBreadcrumb";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import { REPORT_ISSUE_TYPES } from "../../checkout/constants/checkout";
import type { ReportIssueType } from "../../checkout/types/checkout";
import { IssueSelect } from "../components/IssueSelect";
import { OrderItemRows } from "../components/OrderItemRows";
import { useOrderPreview } from "../useOrderPreview";

export default function ReportOrderPage() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const {
    order,
    isLoading: orderLoading,
    error: orderError,
  } = useOrderPreview(orderId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [issueType, setIssueType] = useState<ReportIssueType | null>(null);
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reportIssue, { isLoading }] = useReportOrderIssueMutation();
  const selectedItem = order?.items.find((item) => item.id === selectedId);

  const submit = async () => {
    if (!order) return setError("This order is not available.");
    if (!selectedItem) return setError("Choose the item you are reporting.");
    if (!issueType) return setError("Select the type of issue.");
    if (!description.trim())
      return setError("Describe the issue so we can help resolve it.");
    setError(null);
    try {
      await reportIssue({
        orderId: order.id,
        itemId: selectedItem.id,
        productId: selectedItem.productId,
        type: issueType,
        description: description.trim(),
      }).unwrap();
      navigate(`/orders/${order.id}`, {
        replace: true,
        state: { notice: "Your report has been sent." },
      });
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not send the report right now. Your details are still here—please try again.",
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
      <main className="mx-auto min-h-[62vh] w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        <CommerceBreadcrumb
          items={[
            { label: "Cart", to: "/cart?tab=completed" },
            { label: "View", to: `/orders/${order.id}` },
            { label: "Report" },
          ]}
        />
        {!selectedItem ? (
          <>
            <div className="mt-8 flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold">
                  Which item are you reporting for?
                </h1>
                <p className="mt-5 text-sm font-semibold">Your Items</p>
              </div>
              <p className="self-end text-sm font-semibold">ID {order.id}</p>
            </div>
            <div className="mt-5">
              <OrderItemRows
                items={order.items}
                selectable
                selectedIds={selectedId ? [selectedId] : []}
                onToggle={(id) => setSelectedId(id)}
              />
            </div>
            <p className="mt-5 text-center text-xs text-[#777]">
              Select an item to continue.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-8 text-2xl font-semibold">Report issue</h1>
            <p className="mt-2 text-sm text-[#777]">
              Why are you reporting an issue for this item?
            </p>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="mt-5 text-xs font-medium text-[#20ad65]"
            >
              Change selected item
            </button>
            <div className="mt-7">
              <label className="mb-2 block text-xs font-medium">
                Issue type
              </label>
              <IssueSelect
                label="Select issue type"
                options={REPORT_ISSUE_TYPES}
                value={issueType}
                onChange={(value) => {
                  setIssueType(value);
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
                className="mt-2 min-h-44 w-full resize-y rounded-lg bg-[#fafafa] p-4 text-sm outline-none focus:ring-2 focus:ring-green-100"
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
                  <LoadingSkeleton variant="inline" label="Submitting report" />
                ) : (
                  "Submit"
                )}
              </button>
            </div>
          </>
        )}
      </main>
    </CommerceLayout>
  );
}
