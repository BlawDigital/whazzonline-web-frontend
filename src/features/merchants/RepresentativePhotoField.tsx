import { useEffect, useMemo, useState } from "react";
import { Camera, ImagePlus } from "lucide-react";
import { MediaImage } from "../../shared/media/MediaImage";

export function RepresentativePhotoField({
  file,
  saved,
  disabled,
  onChange,
}: {
  file?: File;
  saved?: string | null;
  disabled?: boolean;
  onChange: (file: File) => void;
}) {
  const [error, setError] = useState("");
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
    <div>
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <span className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-[#e6f4eb]">
          <MediaImage
            kind="avatar"
            src={preview || saved}
            alt="Representative photo preview"
            className="h-full w-full rounded-full object-cover"
          />
          <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-[#22b162] text-white">
            <Camera size={14} aria-hidden="true" />
          </span>
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-medium text-[#202020]">
            Profile photo
          </span>
          <span className="mt-1 block text-[11px] leading-[1.4] text-[#748078]">
            Add a clear photo of the CEO or representative
          </span>
          <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#085e55]">
            <ImagePlus size={14} aria-hidden="true" />
            {file || saved ? "Change photo" : "Add photo"}
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={disabled}
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0];
              if (!next) return;
              if (
                !["image/png", "image/jpeg", "image/webp"].includes(
                  next.type,
                ) ||
                next.size > 5 * 1024 * 1024
              ) {
                setError("Choose a PNG, JPEG or WebP image up to 5 MB.");
                event.target.value = "";
                return;
              }
              setError("");
              onChange(next);
            }}
          />
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
