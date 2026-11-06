import { useMemo } from "react";
import { StoryViewer } from "../merchants/StoryViewer";
import type { Story } from "../merchants/storyModels";
import { OfferPrice } from "./OfferShared";
import {
  offerLabels,
  offerMediaUrls,
  activeOffers,
  offerStatus,
  offerSummary,
  offerTime,
  type Offer,
} from "./offerModels";
export function offerStories(offers: Offer[]): Story[] {
  return offers.flatMap((offer) =>
    offerMediaUrls(offer).map((mediaUrl, index) => {
      return {
        id: `${offer.id}:${index}`,
        title: offer.name || offerLabels[offer.type],
        caption: offer.description || "",
        topic: "OFFER",
        createdAt: offer.startsAt,
        expiresAt: offerStatus(offer) === "ACTIVE" ? offer.endsAt : undefined,
        mediaUrl,
        mediaType: /\.(mp4|webm|mov)(?:\?|$)/i.test(mediaUrl)
          ? "VIDEO"
          : "IMAGE",
        merchant: {
          userId: offer.vendorProfile?.userId ?? "",
          storeName: offer.vendorProfile?.storeName || offer.name || "Merchant",
          logoUrl: offer.vendorProfile?.logoUrl,
        },
      };
    }),
  );
}
export function OfferStoryViewer({
  offers,
  selectedId,
  onClose,
  onShop,
  includeInactive = false,
}: {
  offers: Offer[];
  selectedId: string;
  onClose: () => void;
  onShop: (offer: Offer) => void;
  includeInactive?: boolean;
}) {
  const stories = useMemo(
    () => offerStories(includeInactive ? offers : activeOffers(offers)),
    [offers, includeInactive],
  );
  return (
    <StoryViewer
      viewKind="offer"
      stories={stories}
      initial={Math.max(
        0,
        stories.findIndex((story) => story.id.startsWith(selectedId + ":")),
      )}
      expires={false}
      showDate={false}
      actionLabel={(story) => {
        const offer = offers.find((item) => story.id.startsWith(item.id + ":"));
        const status = offer && offerStatus(offer);
        return status === "ACTIVE"
          ? "Shop now"
          : status === "ENDED"
            ? "Offer ended"
            : status === "SCHEDULED"
              ? "Offer not started"
              : "Draft preview";
      }}
      actionDisabled={(story) => {
        const offer = offers.find((item) => story.id.startsWith(item.id + ":"));
        return !offer || offerStatus(offer) !== "ACTIVE";
      }}
      onClose={onClose}
      renderDetails={(story) => {
        const offer = offers.find((item) => story.id.startsWith(item.id + ":"));
        return offer ? (
          <div className="rounded-xl bg-black/65 p-4 text-white">
            <p className="text-xl font-semibold">{offerSummary(offer)}</p>
            {offer.products[0] &&
              offer.type !== "BUNDLE_DEAL" &&
              offer.type !== "DELIVERY" && (
                <OfferPrice offer={offer} price={offer.products[0].unitPrice} />
              )}
            <p className="mt-1 font-medium">
              {offer.name || offerLabels[offer.type]}
            </p>
            <p className="mt-1 text-sm">
              {offer.description ||
                offer.products.map((product) => product.name).join(", ")}
            </p>
            {!!offer.minimumOrderValue && (
              <p className="mt-1 text-xs">
                Minimum order: ₦{offer.minimumOrderValue.toLocaleString()}
              </p>
            )}
            <p className="mt-1 text-xs">{offerTime(offer)}</p>
          </div>
        ) : null;
      }}
      onAction={(story) => {
        const offer = offers.find((item) => story.id.startsWith(item.id + ":"));
        if (offer && offerStatus(offer) === "ACTIVE") onShop(offer);
      }}
    />
  );
}
