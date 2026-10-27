import { Navigate } from "react-router-dom";
export function SendInvoiceDialog({
  conversationId,
}: {
  conversationId: string;
  onClose: () => void;
}) {
  return (
    <Navigate
      to={`/seller/orders/create?conversation=${encodeURIComponent(conversationId)}`}
    />
  );
}
