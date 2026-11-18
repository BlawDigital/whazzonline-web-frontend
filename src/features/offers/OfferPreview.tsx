import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { assetUrl, naira } from "../seller/api/sellerApi";
import { MediaImage } from "../../shared/media/MediaImage";
import {
  offerCountdown,
  offerLabels,
  offerStatus,
  offerTime,
  type Offer,
} from "./offerModels";
import { useOfferClock } from "./useOfferClock";
import { OfferPrice } from "./OfferShared";
export function OfferBanner({ offer }: { offer: Offer }) {
  const now = useOfferClock();
  return (
    <article className="mx-auto w-full max-w-170 overflow-hidden rounded-[18px] bg-[#0a785e] text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <h3 className="text-lg font-medium">
          {offer.name || offerLabels[offer.type]}
        </h3>
        <span className="rounded-full bg-white/15 px-2 py-1 text-xs">
          {offerTime(offer, now)}
        </span>
      </div>
      <div className="relative flex min-h-46.25 flex-col justify-between bg-[#666] p-4">
        <MediaImage
          kind="vendor"
          src={assetUrl(
            offer.mediaUrls?.[0] ||
            offer.vendorProfile?.bannerUrl ||
            offer.products[0]?.imageUrls[0],
          )}
          alt={offer.name || "Offer preview"}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black/25 via-black/15 to-black" />
        <div className="relative flex items-center gap-3">
          <MediaImage
            kind="avatar"
            src={assetUrl(offer.vendorProfile?.logoUrl)}
            alt=""
            className="h-10 w-10 rounded-full bg-white object-cover"
          />
          <div>
            <p className="text-xs font-medium">
              {offer.vendorProfile?.storeName}
            </p>
            <p className="mt-1 text-[10px] text-white/80">
              {offer.vendorProfile?.category} · {offer.vendorProfile?.city}
            </p>
          </div>
        </div>
        <p className="relative mt-12 whitespace-pre-wrap text-sm leading-5">
          {offer.description || offer.name}
        </p>
      </div>
    </article>
  );
}
export function OfferProductPreview({
  offer,
  manage = false,
}: {
  offer: Offer;
  manage?: boolean;
}) {
  const [productIndex, setProductIndex] = useState(0);
  const { addCartItems } = useCart();
  const navigate = useNavigate();
  const now = useOfferClock();
  const [imageIndex, setImageIndex] = useState(0);
  const product = offer.products[productIndex];
  if (!product)
    return (
      <p className="text-center text-sm text-gray-500">
        No products have been selected.
      </p>
    );
  const images = product.imageUrls || [];
  const status = offerStatus(offer, now);
  return (
    <div className="mx-auto w-full max-w-135">
{/* Pushing */}
      {offer.vendorProfile && (
        <Link
          to={`/vendors/${encodeURIComponent(offer.vendorProfile.userId)}`}
          className="mb-5 flex items-center gap-3 rounded-xl transition-opacity hover:opacity-75"
        >
          <MediaImage
            kind="avatar"
            src={assetUrl(offer.vendorProfile.logoUrl)}
            alt={offer.vendorProfile.storeName || "Vendor"}
            className="h-12 w-12 shrink-0 rounded-full border border-gray-200 bg-white object-cover"
          />

          <div className="min-w-0">
            <p className="truncate text-sm font-bold uppercase">
              {offer.vendorProfile.storeName}
            </p>

            <p className="mt-1 truncate text-xs text-gray-500">
              {offer.vendorProfile.category}
              {offer.vendorProfile.city
                ? ` · ${offer.vendorProfile.city}`
                : ""}
            </p>
          </div>
        </Link>
      )}

      {/* Offer title */}
      <h2 className="mb-4 text-2xl font-medium">
        {offer.name || offerLabels[offer.type]}
      </h2>

      {/* Product image */}
      <div className="relative aspect-[1.25] w-full overflow-hidden rounded-3xl border border-[#f0f0f0] bg-[#f7f7f7]">
        <MediaImage
          kind="product"
          src={assetUrl(images[imageIndex] || images[0])}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="mx-auto mt-3 grid max-w-120 grid-cols-4 gap-3">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              aria-label={`View image ${i + 1}`}
              aria-pressed={imageIndex === i}
              onClick={() => setImageIndex(i)}
              className={`aspect-square overflow-hidden rounded-xl border-2 bg-[#f7f7f7] ${i === imageIndex ? "border-[#22b162]" : "border-transparent"}`}
            >
              <MediaImage
                kind="product"
                src={assetUrl(src)}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
      <h3 className="mt-6 text-2xl font-bold uppercase leading-tight">
        {product.name}
      </h3>
      <p className="mb-6 mt-2 text-[10px] text-gray-500">
        SKU: {product.id.slice(0, 12).toUpperCase()} ·{" "}
        <span className="text-[#22b162]">
          {status === "ACTIVE" ? "Live" : status.toLowerCase()}
        </span>
      </p>
      {offer.type === "BUNDLE_DEAL" ? (
        <p className="text-lg font-semibold">
          Bundle price: {naira(offer.bundlePrice || 0)}
        </p>
      ) : offer.type === "DELIVERY" ? (
        <p className="text-lg font-semibold">
          {offer.deliveryType === "FREE"
            ? "Free delivery"
            : `Delivery: ${naira(offer.deliveryFee || 0)}`}
        </p>
      ) : (
        <OfferPrice offer={offer} price={product.unitPrice} />
      )}
      {!!offer.minimumOrderValue && (
        <p className="mt-3 text-xs text-gray-500">
          Minimum order: {naira(offer.minimumOrderValue)}
        </p>
      )}
      {!!offer.stockLimit && (
        <p className="mt-2 text-xs text-gray-500">
          {Math.max(0, offer.stockLimit - (offer.unitsClaimed || 0))} offer
          units remaining
        </p>
      )}
      {!!offer.applicableLocations?.length && (
        <p className="mt-2 text-xs text-gray-500">
          Delivery area:{" "}
          {offer.applicableLocations
            .join(", ")
            .replaceAll("LOCAL:", "")
            .replaceAll("STATE:", "")
            .replace("NATIONAL", "Nigeria")}
        </p>
      )}
      <div className="mt-7 grid gap-4 rounded-2xl bg-gray-50 p-5 text-sm">
        <div>
          <h4 className="mb-2 text-xs text-gray-500">
            {status === "ENDED" ? "Offer ended" : "Time remaining"}
          </h4>
          <p className="text-lg font-semibold tabular-nums text-[#22b162]">
            {status === "DRAFT"
              ? "Starts after publishing"
              : offerCountdown(
                status === "SCHEDULED" ? offer.startsAt : offer.endsAt,
                now,
              )}
          </p>
        </div>
      </div>
      {offer.products.length > 1 && (
        <div className="mt-7 flex flex-wrap gap-2">
          {offer.products.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setProductIndex(i);
                setImageIndex(0);
              }}
              className={`rounded-full border px-3 py-2 text-xs ${i === productIndex ? "border-[#22b162] bg-green-50" : "border-gray-200"}`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}
      {!manage && offer.vendorProfile && (
        <button
          type="button"
          disabled={
            status !== "ACTIVE" ||
            (offer.type === "BUNDLE_DEAL" ? offer.products : [product]).some(
              (p) => p.quantity < 1 || p.status !== "ACTIVE",
            )
          }
          onClick={() => {
            const selected =
              offer.type === "BUNDLE_DEAL" ? offer.products : [product];
            addCartItems(
              selected.map((p) => ({
                product: {
                  id: p.id,
                  vendorId: offer.vendorProfile!.userId,
                  name: p.name,
                  category: p.category,
                  price: p.unitPrice,
                  image: assetUrl(p.imageUrls[0]) || "",
                },
                quantity: 1,
              })),
            );
            navigate("/cart");
          }}
          className="mt-7 block w-full rounded-full bg-[#22b162] px-5 py-3 text-center text-sm text-white disabled:opacity-40"
        >
          {offer.type === "BUNDLE_DEAL" ? "Add bundle to cart" : "Add to cart"}
        </button>
      )}
      {!manage && offer.vendorProfile && (
        <Link
          className="mt-7 block rounded-full bg-[#22b162] px-5 py-3 text-center text-sm text-white"
          to={`/vendors/${offer.vendorProfile.userId}/products/${product.id}`}
        >
          View product
        </Link>
      )}
    </div>
  );
}
