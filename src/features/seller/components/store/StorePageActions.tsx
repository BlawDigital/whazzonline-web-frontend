import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";

export function StorePageActions({
  label,
  textColor,
  hasMore,
  onMore,
  busy = false,
  showActions = true,
}: {
  label: string;
  textColor?: string;
  hasMore: boolean;
  busy?: boolean;
  onMore?: () => void;
  showActions?: boolean;
}) {
  if (!showActions) return null;

  return (
    <div className="store-page-actions flex gap-[15px] items-center justify-center [margin:35px_0_0] [&.vertical]:flex-col [&.vertical]:[margin:45px_0_10px] [&.vertical]:gap-[14px] [&_.seller-button]:min-h-[44px] [&_.seller-button]:text-[12px] [&_.seller-button]:[padding:12px_28px] [&_button:disabled]:cursor-default max-[700px]:flex-wrap vertical">
      <button
        style={textColor ? { color: textColor } : undefined}
        className={`seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] ${hasMore ? "outline" : "subtle"}`}
        disabled={!hasMore || busy}
        onClick={onMore}
      >
        {busy ? (
          <LoadingSkeleton variant="inline" label="Loading more" />
        ) : (
          label
        )}
      </button>

      <button
        className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        Back to Top
      </button>
    </div>
  );
}
