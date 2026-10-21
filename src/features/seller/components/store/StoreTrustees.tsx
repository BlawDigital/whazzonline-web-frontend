import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { MediaImage } from "../../../../shared/media/MediaImage";
import {
  useStoreCommunity,
  type StoreTrustee,
} from "../../hooks/useStoreCommunity";
import { StoreEmptyState } from "./StoreEmptyState";
import { StorePageActions } from "./StorePageActions";
export function StoreTrustees({
  userId,
  token,
}: {
  userId: string;
  token: string;
}) {
  const data = useStoreCommunity<StoreTrustee>(userId, token, "trustees");
  return (
    <section className="store-trustees">
      <p className="store-trustee-count [color:#2563eb] text-[13px] [margin:28px_0]">
        {data.total.toLocaleString()} Trustees
      </p>
      {data.error && (
        <p
          className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
          role="alert"
        >
          {data.error}
        </p>
      )}
      {data.loading ? (
        <p
          className="store-community-loading min-h-[260px] grid place-items-center [color:#888] text-[14px]"
          role="status"
        >
          <LoadingSkeleton label="Loading trustees" />
        </p>
      ) : data.items.length ? (
        <div className="store-trustee-grid grid [grid-template-columns:repeat(3,_minmax(0,_1fr))] gap-x-[9%] gap-y-[35px] [padding:8px_16px_15px] [&_article]:flex [&_article]:items-center [&_article]:gap-[10px] [&_article]:min-w-0 [&_img]:w-[32px] [&_img]:h-[32px] [&_img]:rounded-[50%] [&_img]:object-cover [&_h3]:[color:#333] [&_h3]:text-[13px] [&_small]:text-[10px] [&_p]:[color:#888] [&_p]:text-[11px] [&_p]:ml-[auto] max-[1050px]:gap-x-[4%] max-[700px]:grid-cols-[1fr] max-[700px]:gap-[25px] max-[700px]:[padding:8px_0]">
          {data.items.map((person) => (
            <article key={person.id}>
              <MediaImage kind="avatar" src={person.avatarUrl} alt="" />
              <div>
                <h3>{person.reviewerName}</h3>
                <small>{person.role}</small>
              </div>
              <p>{person.location}</p>
            </article>
          ))}
        </div>
      ) : !data.error ? (
        <StoreEmptyState kind="Trustees" />
      ) : null}
      {!!data.items.length && (
        <StorePageActions
          textColor="#2563eb"
          label="View more trustees"
          hasMore={data.items.length < data.total}
          busy={data.moreBusy}
          onMore={() => void data.more()}
        />
      )}
    </section>
  );
}
