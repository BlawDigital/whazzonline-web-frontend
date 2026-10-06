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
      <p className="store-trustee-count">
        {data.total.toLocaleString()} Trustees
      </p>
      {data.error && (
        <p className="seller-error" role="alert">
          {data.error}
        </p>
      )}
      {data.loading ? (
        <p className="store-community-loading" role="status">
          Loading trustees…
        </p>
      ) : data.items.length ? (
        <div className="store-trustee-grid">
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
          label="View more trustees"
          hasMore={data.items.length < data.total}
          busy={data.moreBusy}
          onMore={() => void data.more()}
        />
      )}
    </section>
  );
}
