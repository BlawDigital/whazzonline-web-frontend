import { useEffect, useMemo, useState } from "react";
import { Camera } from "lucide-react";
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
      <label className="flex cursor-pointer items-center gap-4 text-sm">
        <span className="relative h-20 w-20 shrink-0">
          <MediaImage
            kind="avatar"
            src={preview || saved}
            alt="Representative photo preview"
            className="h-full w-full rounded-full object-cover"
          />
          <Camera
            size={22}
            aria-hidden="true"
            className="absolute bottom-0 right-0 rounded-full bg-white p-1 text-green-700"
          />
        </span>
        <span>
          CEO or representative photo{" "}
          <span className="block text-xs text-gray-500">
            Choose PNG, JPEG or WebP, up to 5 MB
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={disabled}
            className="mt-2 block w-full max-w-xs text-xs"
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
