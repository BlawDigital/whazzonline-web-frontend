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
      <div className="product-preview-grid">
        <section>
          <div className="preview-main-image">
            <img src={assetUrl(images[image])} alt={product.name} />
          </div>
          <div className="preview-thumbnails">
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
        <section className="preview-details">
          <h1>{product.name}</h1>
          <p className="preview-sku">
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
              <div className="preview-colors">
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
              <div className="preview-variants">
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
              <div className="preview-variants">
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
          <div className="preview-cart">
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
          <div className="preview-store">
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
      <section className="preview-description">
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
