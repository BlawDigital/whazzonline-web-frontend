
import { Link, useSearchParams } from "react-router-dom";
import { useVerifyPaystackPaymentQuery } from "../../../api/commerce.api";
import { useEffect } from "react";
import { useCart } from "../../../context/CartContext";

export default function PaystackCallbackPage() {
    const [searchParams] = useSearchParams();
    const reference = searchParams.get("reference");

    const {
        data,
        error,
        isLoading,
        isFetching,
    } = useVerifyPaystackPaymentQuery(reference ?? "", {
        skip: !reference,
        refetchOnMountOrArgChange: true,
    });
    const { clearCart } = useCart();

    useEffect(() => {
        if (data?.paymentStatus === "paid") {
            clearCart();
        }
    }, [data?.paymentStatus, clearCart]);

    if (!reference) {
        return (
            <main className="mx-auto max-w-xl p-6 text-center">
                <h1 className="text-xl font-semibold">Payment reference missing</h1>
                <p className="mt-2 text-gray-600">
                    We couldn't identify this payment.
                </p>
                <Link to="/cart" className="mt-4 inline-block underline">
                    Return to cart
                </Link>
            </main>
        );
    }

    if (isLoading || isFetching) {
        return (
            <main className="mx-auto max-w-xl p-6 text-center">
                <h1 className="text-xl font-semibold">Verifying your payment…</h1>
                <p className="mt-2 text-gray-600">
                    Please wait while we confirm your transaction. Do not retry
                    payment while verification is in progress.
                </p>
            </main>
        );
    }

    if (data?.paymentStatus === "paid") {
        return (
            <main className="mx-auto max-w-xl p-6 text-center">
                <h1 className="text-2xl font-semibold text-green-700">
                    Payment successful
                </h1>
                <p className="mt-2 text-gray-600">
                    Your payment has been verified and your order is confirmed.
                </p>
                <p className="mt-4">
                    Order reference: <strong>{data.id}</strong>
                </p>
                <Link
                    to="/vendors"
                    className="mt-6 inline-block rounded-lg bg-black px-5 py-3 text-white"
                >
                    Continue shopping
                </Link>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-xl p-6 text-center">
            <h1 className="text-xl font-semibold">
                We couldn't confirm your payment yet
            </h1>
            <p className="mt-2 text-gray-600">
                Your order has not been confirmed. Your payment may still be
                processing, or verification may have failed.
            </p>
            {error && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                    We couldn't verify the transaction right now. Please try again
                    shortly or contact support before paying again.
                </p>
            )}
            <Link to="/cart" className="mt-4 inline-block underline">
                Return to cart
            </Link>
        </main>
    );
}