import { ProductOptionSelector } from "../../../../shared/products/ProductOptionSelector";
import { Link } from "react-router-dom";
import { MediaImage } from "../../../../shared/media/MediaImage";
import { useState } from "react";
import { BadgeCheck, Heart, ShieldCheck, MessageCircle } from "lucide-react";
import {
  assetUrl,
  naira,
  priceOf,
  type SellerProduct,
  type StoreProfile,
} from "../../api/sellerApi";
export function ProductPreview({
  product,
  profile,
}: {
  product: SellerProduct;
  profile: StoreProfile;
}) {
  const [image, setImage] = useState(0);
  const [variant, setVariant] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const images = product.imageUrls;
  const stock = product.variants.length
    ? (product.variants[variant]?.quantity ?? 0)
    : product.quantity;
  return (
    <>
      <div className="product-preview-grid grid [grid-template-columns:1.14fr_1fr] gap-[7%] max-[800px]:grid-cols-[1fr] max-[800px]:gap-[25px]">
        <section>
          <div className="preview-main-image aspect-square overflow-hidden rounded-2xl border border-gray-100 bg-[#f8f8f8] lg:aspect-auto lg:h-[450px]">
            <MediaImage
              src={images[image]}
              kind="product"
              alt={product.name}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="preview-thumbnails flex gap-3 overflow-x-auto py-3 [&_button]:h-16 [&_button]:w-16 [&_button]:shrink-0 [&_button]:overflow-hidden [&_button]:rounded-xl [&_button]:border-2 [&_button]:border-gray-100 [&_button.active]:border-[#22b162] [&_img]:h-full [&_img]:w-full [&_img]:object-contain sm:[&_button]:h-20 sm:[&_button]:w-20">
            {images.map((src, index) => (
              <button
                key={src}
                className={image === index ? "active" : ""}
                aria-label={`Image ${index + 1}`}
                onClick={() => setImage(index)}
              >
                <img src={assetUrl(src)} alt="" />
              </button>
            ))}
          </div>
        </section>
        <section className="preview-details pt-[28px] [&_h1]:text-[27px] [&_h1]:font-bold [&_h1]:[text-transform:uppercase] [&_h1]:leading-[1.3] [&_>_h2]:text-[24px] [&_>_h2]:font-bold [&_>_h2]:[margin:24px_0] [&_legend]:text-[9px] [&_legend]:[color:#a0a8b5] [&_legend]:tracking-[1px] [&_legend]:font-semibold">
          <h1>{product.name}</h1>
          <p className="preview-sku text-[10px] [color:#818181] mt-[8px] [&_span]:[color:#22b162]">
            SKU:{" "}
            {product.id
              ? `WHZ-${product.id
                  .replace(/[^a-z0-9]/gi, "")
                  .slice(0, 6)
                  .toUpperCase()}`
              : "Assigned when published"}{" "}
            · <span>{stock ? "In Stock" : "Out of stock"}</span>
          </p>
          <h2>
            {naira(
              product.status === "DRAFT"
                ? (product.promoPrice ?? product.unitPrice)
                : priceOf(product),
            )}
          </h2>
          <ProductOptionSelector
            variants={product.variants}
            selected={variant}
            onSelect={(index) => {
              setVariant(index);
              setQuantity(1);
              setImage(product.variants[index]?.imageIndexes?.[0] ?? 0);
            }}
          />
          <div className="preview-cart my-6 grid grid-cols-[44px_44px_44px_44px] items-center gap-2 [&_>_button]:grid [&_>_button]:h-11 [&_>_button]:place-items-center [&_>_button]:rounded-lg [&_>_button]:bg-gray-100 [&_>_button]:text-sm [&_>_span]:grid [&_>_span]:h-11 [&_>_span]:place-items-center [&_>_span]:rounded-lg [&_>_span]:bg-gray-100 [&_>_span]:text-sm [&_>_.preview-cart-button]:col-span-4 [&_>_.preview-cart-button]:flex [&_>_.preview-cart-button]:h-auto [&_>_.preview-cart-button]:min-h-12 [&_>_.preview-cart-button]:flex-wrap [&_>_.preview-cart-button]:items-center [&_>_.preview-cart-button]:justify-center [&_>_.preview-cart-button]:gap-3 [&_>_.preview-cart-button]:px-4 [&_>_.preview-cart-button]:py-3">
            <button
              disabled={quantity <= 1}
              onClick={() => setQuantity(quantity - 1)}
            >
              −
            </button>
            <span>{quantity}</span>
            <button
              disabled={quantity >= stock}
              onClick={() => setQuantity(quantity + 1)}
            >
              +
            </button>
            <button
              disabled
              aria-label="Chat unavailable in seller preview"
              title="Buyer chat is available after publication"
            >
              <MessageCircle size={19} />
            </button>
            <button
              className="preview-cart-button"
              disabled
              title="Cart is available to buyers after publication"
            >
              Add to Cart{" "}
              <strong>
                {naira(
                  (product.status === "DRAFT"
                    ? (product.promoPrice ?? product.unitPrice)
                    : priceOf(product)) * quantity,
                )}
              </strong>
            </button>
          </div>
          <div className="preview-store [background:#fafafa] [border:1px_solid_#eee] rounded-[20px] flex items-center flex-wrap gap-[10px] p-[18px] max-w-[390px] [&_>_img]:w-[38px] [&_>_img]:h-[38px] [&_>_img]:rounded-[10px] [&_>_img]:object-contain [&_strong]:flex [&_strong]:items-center [&_strong]:gap-[5px] [&_strong]:text-[12px] [&_small]:block [&_small]:text-[9px] [&_small]:[color:#818181] [&_>_span]:ml-[auto] [&_>_span]:text-[10px] [&_>_span]:[color:#22b162] [&_>_span]:font-semibold [&_p]:flex [&_p]:items-center [&_p]:gap-[5px] [&_p]:[border-top:1px_solid_#eee] [&_p]:w-[100%] [&_p]:pt-[12px] [&_p]:mt-[3px] [&_p]:text-[9px] [&_p]:[color:#818181] [&_>_a]:text-[11px] [&_>_a]:[color:#23b264] [&_>_a]:ml-[auto]">
            <MediaImage src={profile.logoUrl} kind="vendor" alt="Store logo" />
            <div>
              <strong>
                {profile.storeName}{" "}
                {profile.reviewStatus === "APPROVED" && (
                  <BadgeCheck size={16} color="#0095ff" />
                )}
              </strong>
              <small>
                {profile.category} · {profile.city}, {profile.state}
              </small>
            </div>
            <Link to="/seller/shop">Visit store</Link>
            <p>
              <span
                className="inline-flex items-center gap-1"
                style={{ color: "#dc2626" }}
              >
                <Heart size={15} /> {product.likeCount ?? 0} loves
              </span>{" "}
              <span
                className="inline-flex items-center gap-1"
                style={{ color: "#008eff" }}
              >
                <ShieldCheck size={15} />{" "}
                {profile.trusteeCount ?? profile.trustReviewCount ?? 0} Trustees
              </span>
            </p>
          </div>
        </section>
      </div>
      <section className="preview-description mt-[35px] max-w-[630px] [&_h2]:font-bold [&_h2]:text-[15px] [&_>_p]:[color:#818181] [&_>_p]:text-[13px] [&_>_p]:leading-[1.8] [&_>_p]:[margin:20px_0_35px] [&_>_p]:whitespace-pre-wrap [&_dl]:grid [&_dl]:[grid-template-columns:1fr_1fr] [&_dl]:[gap:35px_50px] [&_dt]:text-[9px] [&_dt]:font-semibold [&_dt]:[text-transform:uppercase] [&_dt]:tracking-[1px] [&_dt]:[color:#a0a8b5] [&_dt]:mb-[14px] [&_dd]:text-[12px] [&_dd]:leading-[1.7] [&_dd]:[color:#818181] max-[800px]:[&_dl]:gap-[25px]">
        <h2>Product Description</h2>
        <p>{product.description}</p>
        <dl>
          {Object.entries(product.specifications ?? {}).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
