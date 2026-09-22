import { ArrowLeft, Minus, Plus, ShoppingCart, } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import BottomNavigation from "../../components/layout/BottomNavigation";
import { products } from "../VendorDetails/products.data";
import { useCart } from "../../context/CartContext";

export default function ProductDetailsPage() {
    const { vendorId, productId } = useParams();
    const navigate = useNavigate();


    const product = products.find(
        (item) =>
            item.id === productId &&
            item.vendorId === vendorId,
    );

    const {
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        getQuantity,
        getItemTotal,
    } = useCart();

    if (!product) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h1 className="text-xl font-bold text-gray-900">
                        Product not found
                    </h1>

                    <button
                        onClick={() => navigate(-1)}
                        className="mt-4 text-sm font-medium text-blue-600"
                    >
                        Go back
                    </button>
                </div>
            </div>
        );
    }

    const quantity = getQuantity(product.id);
    const itemTotal = getItemTotal(product.id);

    return (
        <div className="min-h-screen bg-gray-50 pb-28">
            {/* Header */}
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto max-w-4xl px-5 py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-900"
                    >
                        <ArrowLeft size={19} />
                        Back
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-4xl px-5 py-6">
                {/* Product image */}
                <div className="overflow-hidden rounded-2xl bg-white">
                    <div className="aspect-square sm:aspect-4/3">
                        <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-cover"
                        />
                    </div>
                </div>

                {/* Product information */}
                <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
                    <p className="text-sm font-medium text-gray-400">
                        {product.category}
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                        {product.name}
                    </h1>
                    <div className="mt-6 flex items-center justify-between gap-4">
                        <p className="text-2xl font-bold text-gray-900">
                            ₦{product.price.toLocaleString()}
                        </p>

                        {quantity > 0 && (
                            <div className="flex items-center rounded-xl border border-gray-200 bg-white">
                                <button
                                    onClick={() => decreaseQuantity(product.id)}
                                    className="flex h-10 w-10 items-center justify-center text-gray-600 transition hover:bg-gray-50"
                                    aria-label="Decrease quantity"
                                >
                                    <Minus size={17} />
                                </button>

                                <span className="flex h-10 min-w-10 items-center justify-center border-x border-gray-200 px-3 text-sm font-semibold text-gray-900">
                                    {quantity}
                                </span>

                                <button
                                    onClick={() => increaseQuantity(product.id)}
                                    className="flex h-10 w-10 items-center justify-center text-gray-600 transition hover:bg-gray-50"
                                    aria-label="Increase quantity"
                                >
                                    <Plus size={17} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Description */}
                    <div className="mt-8">
                        <h2 className="text-lg font-bold text-gray-900">
                            Description
                        </h2>

                        <p className="mt-3 text-sm leading-7 text-gray-600">
                            This is a high-quality {product.name.toLowerCase()}.
                            Enjoy reliable performance and excellent quality
                            from this product.
                        </p>
                    </div>

                    {/* Add to cart */}
                    <button
                        onClick={() => addToCart(product)}
                        className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#27AE60] px-6 text-sm font-semibold text-white transition hover:bg-gray-800 active:scale-[0.99]"
                    >
                        <ShoppingCart size={18} />

                        {quantity > 0 ? `Add to cart · ₦${itemTotal.toLocaleString()}` : `Add to cart · ₦${product.price.toLocaleString()}`}
                    </button>
                </section>
            </main>

            <BottomNavigation />
        </div>
    );
}