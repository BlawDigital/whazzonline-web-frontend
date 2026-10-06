import { BadgeCheck, MapPin, Plus, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import { MediaImage } from "../../../../shared/media/MediaImage";
import { assetUrl, type Storefront } from "../../api/sellerApi";
import { useState } from "react";
export function StoreHero({ store }: { store: Storefront }) {
  const profile = store.profile;
  const [message, setMessage] = useState("");
  return (
    <>
      <section
        className="seller-store-hero"
        style={
          profile.bannerUrl
            ? { backgroundImage: `url(${assetUrl(profile.bannerUrl)})` }
            : undefined
        }
      >
        <MediaImage
          kind="vendor"
          className="seller-store-logo"
          src={assetUrl(profile.logoUrl)}
          alt={`${profile.storeName} logo`}
        />
        <div className="seller-hero-bottom">
          <div>
            <h1>
              {profile.storeName}{" "}
              {profile.reviewStatus === "APPROVED" && (
                <BadgeCheck color="#0095ff" size={22} />
              )}
            </h1>
            <p className="line-clamp-3">{profile.description}</p>
            <p className="muted">
              {profile.category} · <MapPin size={15} /> {profile.city},{" "}
              {profile.state}
            </p>
            <div className="store-stats">
              <span>
                {store.products
                  .reduce((sum, product) => sum + (product.likeCount ?? 0), 0)
                  .toLocaleString()}{" "}
                loves
              </span>
              <span>
                Trust count:{" "}
                {(
                  profile.trusteeCount ??
                  profile.trustReviewCount ??
                  0
                ).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="seller-hero-actions">
            <button
              className="seller-button outline"
              onClick={() => {
                void (async () => {
                  try {
                    const url = `${window.location.origin}/vendors/${profile.userId}`;
                    if (navigator.share)
                      await navigator.share({ title: profile.storeName, url });
                    else {
                      await navigator.clipboard.writeText(url);
                      setMessage("Store link copied.");
                    }
                  } catch {
                    setMessage(
                      "Unable to share. Please copy the store URL from the terms screen.",
                    );
                  }
                })();
              }}
            >
              <Share2 size={18} /> Share
            </button>
            <Link className="seller-button green" to="/seller/products/new">
              <Plus size={20} />
              Add product
            </Link>
          </div>
        </div>
      </section>
      {message && (
        <p role="status" className="store-share-message">
          {message}
        </p>
      )}
    </>
  );
}
