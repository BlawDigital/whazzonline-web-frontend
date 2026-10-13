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
  const selected = product.variants[variant];
  const colors = [
    ...new Set(
      product.variants.map((v) => v.color).filter((v): v is string => !!v),
    ),
  ];
  const sizes = [
    ...new Set(
      product.variants.map((v) => v.size).filter((v): v is string => !!v),
    ),
  ];
  const choose = (key: "color" | "size", value: string) => {
    const index = product.variants.findIndex(
      (v) =>
        v[key] === value &&
        (key === "color"
          ? !selected?.size || v.size === selected.size
          : !selected?.color || v.color === selected.color),
    );
    const next =
      index >= 0 ? index : product.variants.findIndex((v) => v[key] === value);
    setVariant(next);
    setQuantity(1);
    const imageIndex = product.variants[next]?.imageIndexes?.[0];
    if (imageIndex !== undefined) setImage(imageIndex);
  };
  const stock = product.variants.length
    ? (product.variants[variant]?.quantity ?? 0)
    : product.quantity;
  return (
    <>
      <div className="product-preview-grid grid [grid-template-columns:1.14fr_1fr] gap-[7%] max-[800px]:grid-cols-[1fr] max-[800px]:gap-[25px]">
        <section>
          <div className="preview-main-image overflow-hidden [background:#f8f8f8] [border:1px_solid_#eee] rounded-[24px] h-[450px] grid place-items-center [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:max-h-[100%] [&_img]:object-cover max-[800px]:overflow-hidden max-[800px]:h-[350px]">
            <img src={assetUrl(images[image])} alt={product.name} />
          </div>
          <div className="preview-thumbnails flex gap-[12px] [padding:14px_30px] [&_button]:[background:#f8f8f8] [&_button]:[border:1px_solid_#eee] [&_button]:rounded-[14px] [&_button]:w-[110px] [&_button]:h-[110px] [&_button.active]:[border:2px_solid_#22b162] [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:object-cover max-[800px]:[padding:14px_0] max-[800px]:[&_button]:w-[85px] max-[800px]:[&_button]:h-[85px]">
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
          {colors.length > 0 && (
            <fieldset>
              <legend>SELECT COLOR</legend>
              <div className="preview-colors flex gap-[10px] items-start [margin:12px_0_26px] [&_button]:flex [&_button]:items-center [&_button]:flex-col [&_button]:gap-[5px] [&_button]:p-[2px] [&_span]:block [&_span]:w-[28px] [&_span]:h-[28px] [&_span]:rounded-[50%] [&_span]:[border:1px_solid_#ddd] [&_button.active_span]:[outline:2px_solid_#202020] [&_button.active_span]:[outline-offset:2px] [&_small]:text-[9px]">
                {colors.map((color) => (
                  <button
                    key={color}
                    aria-label={`Color ${color}`}
                    aria-pressed={selected?.color === color}
                    className={selected?.color === color ? "active" : ""}
                    onClick={() => choose("color", color)}
                  >
                    <span
                      style={{
                        backgroundColor: CSS.supports("color", color)
                          ? color
                          : "#b0b0b0",
                      }}
                    />
                    {!CSS.supports("color", color) && <small>{color}</small>}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {sizes.length > 0 && (
            <fieldset>
              <legend>SELECT SIZE</legend>
              <div className="preview-variants flex flex-wrap gap-[7px] mt-[12px] [&_button]:[background:#f4f4f4] [&_button]:rounded-[8px] [&_button]:[padding:10px_16px] [&_button]:text-[12px] [&_button.active]:[outline:1px_solid_#333]">
                {sizes.map((size) => (
                  <button
                    key={size}
                    aria-pressed={selected?.size === size}
                    className={selected?.size === size ? "active" : ""}
                    disabled={
                      !!selected?.color &&
                      !product.variants.some(
                        (v) => v.color === selected.color && v.size === size,
                      )
                    }
                    onClick={() => choose("size", size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {!colors.length && !sizes.length && product.variants.length > 0 && (
            <fieldset>
              <legend>SELECT VARIANT</legend>
              <div className="preview-variants flex flex-wrap gap-[7px] mt-[12px] [&_button]:[background:#f4f4f4] [&_button]:rounded-[8px] [&_button]:[padding:10px_16px] [&_button]:text-[12px] [&_button.active]:[outline:1px_solid_#333]">
                {product.variants.map((v, index) => (
                  <button
                    key={index}
                    className={variant === index ? "active" : ""}
                    onClick={() => {
                      setVariant(index);
                      setQuantity(1);
                    }}
                  >
                    {v.type}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <div className="preview-cart flex gap-[5px] [margin:28px_0] [&_>_button]:[background:#f4f4f4] [&_>_button]:rounded-[10px] [&_>_button]:p-[16px] [&_>_button]:min-w-[46px] [&_>_button]:text-[13px] [&_>_span]:[background:#f4f4f4] [&_>_span]:rounded-[10px] [&_>_span]:p-[16px] [&_>_span]:min-w-[46px] [&_>_span]:text-[13px] [&_>_span]:text-center [&_>_span]:font-semibold [&_>_.preview-cart-button]:flex [&_>_.preview-cart-button]:justify-between [&_>_.preview-cart-button]:gap-[15px] [&_>_.preview-cart-button]:[flex:1] [&_>_.preview-cart-button]:font-bold [&_>_.preview-cart-button]:[opacity:1] [&_>_.preview-cart-button]:cursor-default">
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
              <Heart size={15} /> {product.likeCount ?? 0} loves{" "}
              <ShieldCheck size={15} /> Trust count:{" "}
              {profile.trustReviewCount ?? 0}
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
