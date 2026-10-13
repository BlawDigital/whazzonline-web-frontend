import { useEffect, useRef, useState } from "react";
import { ImageCropDialog } from "./ImageCropDialog";

export function CroppedMediaField({
  value,
  onChange,
  videoOnly = false,
  initialUrl,
  initialVideo = false,
}: {
  value: File | null;
  onChange: (file: File | null) => void;
  videoOnly?: boolean;
  initialUrl?: string;
  initialVideo?: boolean;
}) {
  const [original, setOriginal] = useState<File | null>(null);
  const [cropping, setCropping] = useState(false);
  const [pending, setPending] = useState<File | null>(null);
  const previewImage = useRef<HTMLImageElement>(null);
  const previewVideo = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const url = value ? URL.createObjectURL(value) : initialUrl;
    const node =
      value?.type.startsWith("video/") || (!value && initialVideo)
        ? previewVideo.current
        : previewImage.current;
    if (node && url) node.src = url;
    return () => {
      if (value && url) URL.revokeObjectURL(url);
    };
  }, [value, initialUrl, initialVideo]);
  const source = value || initialUrl;
  const isVideo = value ? value.type.startsWith("video/") : initialVideo;
  return (
    <div className="grid gap-3">
      <label className="grid gap-2 text-sm">
        {videoOnly
          ? "Video"
          : initialUrl
            ? "Replace image or video (optional)"
            : "Image or video"}
        <input
          type="file"
          accept={
            videoOnly
              ? "video/mp4,video/quicktime,video/webm"
              : "image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
          }
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            const allowed = [
              "video/mp4",
              "video/quicktime",
              "video/webm",
              ...(!videoOnly ? ["image/jpeg", "image/png", "image/webp"] : []),
            ];
            if (!allowed.includes(file.type) || file.size > 50 * 1024 * 1024) {
              setError("Choose a supported image or video up to 50 MB.");
              return;
            }
            setError("");
            if (file.type.startsWith("image/")) {
              setPending(file);
              setCropping(true);
            } else {
              onChange(file);
              setOriginal(null);
            }
          }}
          className="block w-full rounded-lg border border-gray-200 p-3"
        />
      </label>
      {source && (
        <div className="mx-auto w-full max-w-[230px] overflow-hidden rounded-xl bg-gray-100">
          {isVideo ? (
            <video
              ref={previewVideo}
              controls
              playsInline
              preload="metadata"
              className="max-h-80 w-full"
            />
          ) : (
            <img
              ref={previewImage}
              alt="Story upload preview"
              className="aspect-[9/16] w-full object-cover"
            />
          )}
        </div>
      )}
      {original && value && (
        <button
          type="button"
          onClick={() => {
            setPending(original);
            setCropping(true);
          }}
          className="justify-self-start text-sm text-green-700 underline"
        >
          Adjust crop
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {cropping && pending && (
        <ImageCropDialog
          file={pending}
          aspect={9 / 16}
          onCancel={() => {
            setPending(null);
            setCropping(false);
          }}
          onConfirm={(file) => {
            onChange(file);
            setOriginal(pending);
            setPending(null);
            setCropping(false);
          }}
        />
      )}
    </div>
  );
}
