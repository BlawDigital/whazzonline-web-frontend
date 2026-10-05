import { useEffect, useMemo } from "react";
import { Camera, FileText } from "lucide-react";
import { assetUrl } from "../../api/sellerApi";
export function IdentityUpload({
  name,
  label,
  file,
  saved,
  onChange,
}: {
  name: string;
  label: string;
  file?: File;
  saved?: string;
  onChange: (file: File) => void;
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
  return (
    <div className="seller-field">
      {label}
      <label
        className={`identity-upload ${name === "logo" ? "identity-logo" : ""}`}
      >
        {preview || saved ? (
          <img src={preview || assetUrl(saved)} alt={label} />
        ) : name === "logo" ? (
          <Camera size={28} />
        ) : (
          <>
            <FileText size={24} />
            <span>Upload file</span>
            <small>2MB (PNG, JPEG)</small>
          </>
        )}
        <input
          aria-label={label}
          type="file"
          accept="image/png,image/jpeg"
          onChange={(event) => {
            const next = event.target.files?.[0];
            if (next) onChange(next);
          }}
        />
      </label>
    </div>
  );
}
