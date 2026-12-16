import { useEffect, useMemo } from "react";
import { Camera, FileText } from "lucide-react";
import { assetUrl } from "../../api/sellerApi";
export function IdentityUpload({
  name,
  label,
  file,
  saved,
  onChange,
  onOpenSavedPdf,
}: {
  name: string;
  label: string;
  file?: File;
  saved?: string;
  onChange: (file: File) => void;
  onOpenSavedPdf?: () => void;
}) {
  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : undefined),
    [file],
  );
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const source = preview || assetUrl(saved);
  const isPdf =
    name === "cac" &&
    (file
      ? file.type === "application/pdf"
      : /\.pdf(?:[?#]|$)/i.test(saved ?? ""));
  return (
    <div className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
      {label}
      <label
        className={`identity-upload relative [background:#f4f4f4] [border:1px_dashed_#d5d5d5] rounded-[10px] flex items-center justify-center flex-col gap-[10px] mt-[9px] w-[200px] h-[150px] [color:#aaa] overflow-hidden text-center [&_span]:max-w-[95%] [&_span]:[overflow-wrap:anywhere] [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:object-contain [&_small]:m-[0] [&_small]:text-[10px] [&_input]:absolute [&_input]:[inset:0] [&_input]:w-[100%] [&_input]:h-[100%] [&_input]:[opacity:0] [&_input]:cursor-pointer ${name === "logo" ? "identity-logo rounded-[50%] w-[150px] h-[150px]" : ""}`}
      >
        {source && isPdf ? (
          <>
            <FileText size={28} aria-hidden="true" />
            <span>{file?.name ?? "CAC certificate"}</span>
            <small>PDF document</small>
          </>
        ) : source ? (
          <img src={source} alt={label} />
        ) : name === "logo" ? (
          <Camera size={28} />
        ) : (
          <>
            <FileText size={24} />
            <span>Upload file</span>
            <small>
              {name === "cac" ? "5MB (PDF, PNG, JPEG)" : "2MB (PNG, JPEG)"}
            </small>
          </>
        )}
        <input
          aria-label={label}
          type="file"
          accept={
            name === "cac"
              ? "application/pdf,.pdf,image/png,image/jpeg"
              : "image/png,image/jpeg"
          }
          onChange={(event) => {
            const next = event.target.files?.[0];
            if (next) onChange(next);
            event.target.value = "";
          }}
        />
      </label>
      {source &&
        isPdf &&
        (file ? (
          <a
            className="mt-2 inline-block text-[#168b4b] underline"
            href={source}
            target="_blank"
            rel="noreferrer"
          >
            Open PDF
          </a>
        ) : (
          <button
            type="button"
            className="mt-2 inline-block text-[#168b4b] underline"
            onClick={onOpenSavedPdf}
          >
            Open PDF
          </button>
        ))}
    </div>
  );
}
