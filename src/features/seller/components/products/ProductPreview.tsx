import { useState } from "react";
import { BadgeCheck, Heart, ShieldCheck } from "lucide-react";
import {
  assetUrl,
  naira,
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
          <h2>{naira(product.promoPrice ?? product.unitPrice)}</h2>
          {product.variants.length > 0 && (
            <fieldset>
              <legend>SELECT VARIANT</legend>
              <div className="preview-variants">
                {product.variants.map((item, index) => (
                  <button
                    key={index}
                    className={variant === index ? "active" : ""}
                    onClick={() => {
                      setVariant(index);
                      setQuantity(1);
                    }}
                  >
                    {[item.type, item.color, item.size]
                      .filter(Boolean)
                      .join(" · ")}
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
              className="preview-cart-button"
              disabled
              title="Cart is available to buyers after publication"
            >
              Add to Cart{" "}
              <strong>
                {naira((product.promoPrice ?? product.unitPrice) * quantity)}
              </strong>
            </button>
          </div>
          <div className="preview-store">
            <img src={assetUrl(profile.logoUrl)} alt="Store logo" />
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
            <span>Visit store</span>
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
