export function StorePageActions({
  label,
  hasMore,
  onMore,
  busy = false,
}: {
  label: string;
  hasMore: boolean;
  busy?: boolean;
  onMore?: () => void;
}) {
  return (
    <div className="store-page-actions vertical">
      <button
        className={`seller-button ${hasMore ? "outline" : "subtle"}`}
        disabled={!hasMore || busy}
        onClick={onMore}
      >
        {busy ? "Loading…" : label}
      </button>
      <button
        className="seller-button outline"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        Back to Top
      </button>
    </div>
  );
}
