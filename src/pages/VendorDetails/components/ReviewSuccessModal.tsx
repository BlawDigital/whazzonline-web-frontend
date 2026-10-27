import { Check } from "lucide-react";
import { useEffect } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function ReviewSuccessModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 px-5"
      onClick={onClose}
    >
      <div
        aria-labelledby="review-success-title"
        aria-modal="true"
        className="flex max-h-[calc(100dvh-32px)] w-full max-w-[420px] flex-col items-center gap-5 overflow-auto rounded-[20px] bg-white px-8 py-10 text-center shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <span className="grid h-16 w-16 place-items-center rounded-full bg-[#27AE600D]">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#27AE60]">
            <Check className="h-6 w-6 text-white" strokeWidth={3} />
          </span>
        </span>

        <div className="flex flex-col gap-2">
          <h2
            className="font-['Poppins'] text-xl font-medium text-[#1C1C1C]"
            id="review-success-title"
          >
            Review submitted
          </h2>
          <p className="font-['Poppins'] text-sm font-normal leading-[150%] text-[#545454]/80">
            Thank you for sharing your feedback. Your review helps other buyers
            shop with confidence.
          </p>
        </div>

        <button
          className="w-full rounded-[40px] bg-[#27AE60] px-10 py-4 font-['Poppins'] text-base font-medium leading-[22px] text-white transition hover:opacity-90"
          onClick={onClose}
          type="button"
        >
          Done
        </button>
      </div>
    </div>
  );
}
