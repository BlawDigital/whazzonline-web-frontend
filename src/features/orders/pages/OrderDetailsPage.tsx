import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { CommerceBreadcrumb } from "../../../shared/components/CommerceBreadcrumb";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import {
  DELIVERY_FEE,
  SERVICE_CHARGE,
} from "../../checkout/constants/checkout";
import { formatNaira } from "../../checkout/utils/currency";
import { OrderItemRows } from "../components/OrderItemRows";
import { useOrderPreview } from "../useOrderPreview";

export default function OrderDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { orderId } = useParams();
  const { order, isLoading, error } = useOrderPreview(orderId);
  if (isLoading || error || !order) {
    return (
      <CommerceLayout>
        <main
          className="mx-auto max-w-3xl px-5 py-16 text-center"
          role="status"
        >
          {isLoading ? (
            <LoadingSkeleton variant="list" label="Loading order" />
          ) : error ? (
            "We could not load this order."
          ) : (
            "Order not found."
          )}
        </main>
      </CommerceLayout>
    );
  }
  const subtotal = order.items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        <CommerceBreadcrumb
          items={[
            { label: "Cart", to: "/cart?tab=completed" },
            { label: "View" },
          ]}
        />
        {(location.state as { notice?: string } | null)?.notice ? (
          <p className="mt-5 rounded-xl bg-[#effaf4] px-4 py-3 text-sm text-[#187f4b]">
            {(location.state as { notice: string }).notice}
          </p>
        ) : null}
        {order.invoices?.map(invoice => <Link key={invoice.id} to={`/invoices/${invoice.id}`} className="mt-5 mr-3 inline-flex rounded-full bg-[#21b163] px-5 py-3 text-sm font-semibold text-white">{invoice.status === "PAID" ? "View receipt" : "View merchant invoice"}</Link>)}
        <div className="mt-8 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Your Items</h1>
          <p className="text-sm font-semibold">ID {order.id}</p>
        </div>
        <div className="mt-5">
          <OrderItemRows items={order.items} />
        </div>
        <section className="mt-8 rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-5 sm:p-7">
          <h2 className="text-sm font-semibold">Payment Summary</h2>
          <div className="mt-5 border-t border-[#e9e9e9] pt-4 text-xs text-[#666] sm:text-sm">
            {[
              [`Subtotal (${order.itemCount} items)`, subtotal],
              ["Delivery Fee", DELIVERY_FEE],
              ["Service Charge", SERVICE_CHARGE],
            ].map(([label, amount]) => (
              <div key={String(label)} className="mt-4 flex justify-between">
                <span>{label}</span>
                <span className="font-medium text-[#222]">
                  {formatNaira(Number(amount))}
                </span>
              </div>
            ))}
            <div className="mt-4 flex justify-between">
              <span>Payment Method</span>
              <span className="font-medium text-[#222]">Simulated payment</span>
            </div>
          </div>
          <div className="mt-5 flex justify-between border-t border-[#e9e9e9] pt-5 text-sm font-semibold">
            <span>Total Amount</span>
            <span className="text-lg text-[#20ad65]">
              {formatNaira(order.total)}
            </span>
          </div>
        </section>
        <div className="mx-auto mt-9 grid w-full max-w-sm gap-3">
          {order.status === "completed" ? (
            <button
              type="button"
              onClick={() => navigate(`/orders/${order.id}/return`)}
              className="h-12 rounded-xl bg-[#24b56a] text-sm font-semibold text-white"
            >
              Return Item
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => navigate(`/orders/${order.id}/report`)}
            className="h-12 rounded-xl border border-[#ededed] text-sm font-semibold"
          >
            Report issue
          </button>
        </div>
      </main>
    </CommerceLayout>
  );
}

