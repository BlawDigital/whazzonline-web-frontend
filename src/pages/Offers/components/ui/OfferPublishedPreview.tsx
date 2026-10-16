'use client';

interface Props {
  title?: string;
  message?: string;
  onClose?: () => void;
}

export default function OfferPublishedPreview({
  title = 'Offer posted',
  message = 'Your offer has been posted',
  onClose,
}: Props) {
  return (
    /* ── Overlay — Frame 2147228423 ── */
    <div className="fixed inset-0 z-50 bg-[rgba(18,18,18,0.5)]">

      {/* ── Close button — top-right, 75×75 white square ── */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-8 top-8 flex h-[75px] w-[75px] items-center justify-center bg-white transition-colors hover:bg-[#F4F4F4]"
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0A0A0A"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
      </button>

      {/* ── Modal card — Frame 2147228292 ── */}
      <div className="absolute left-1/2 top-[26%] flex w-full max-w-130.25 -translate-x-1/2 flex-col items-center justify-center gap-10 rounded-[20px] bg-white p-8">
        {/* Content wrapper — Frame 2147227749 (gap 60) */}
        <div className="flex w-full max-w-87 flex-col items-center gap-15">
          {/* Success circle — Frame 2147226687 */}
          <div className="relative flex h-50 w-50 items-center justify-center rounded-full border-[5px] border-[#41DB82] bg-[#27AE60]">
            {/* Check mark — 40×40 */}
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m5 12 5 5L19 7" />
            </svg>
          </div>

          {/* Title + message — Frame 2147227709 (gap 16) */}
          <div className="flex w-full flex-col items-center gap-4">
            <h2 className="font-body text-[32px] font-medium leading-none tracking-[-1px] text-[#1C1C1C]">
              {title}
            </h2>
            <p className="w-full text-center font-body text-base leading-[150%] text-[rgba(84,84,84,0.8)]">
              {message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}