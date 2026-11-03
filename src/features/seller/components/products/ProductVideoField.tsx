import { useEffect, useRef, useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import {
  MAX_VIDEO_BYTES,
  MAX_VIDEO_SECONDS,
  VIDEO_TYPES,
} from "../../utils/productDraft";

function readDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("We couldn't read this video file."));
    };
    video.src = url;
  });
}

// decodeAudioData rejects when the file has no audio track.
async function hasAudioTrack(file: File): Promise<boolean> {
  const Ctx = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctx) return false; // the server enforces it
  const ctx = new Ctx();
  try {
    await ctx.decodeAudioData(await file.arrayBuffer());
    return true;
  } catch {
    return false;
  } finally {
    ctx.close();
  }
}

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
};

export function ProductVideoField({ file, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) return setPreviewUrl("");
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function handleSelect(selected?: File) {
    if (!selected) return;
    setError("");
    if (inputRef.current) inputRef.current.value = "";

    if (!VIDEO_TYPES.includes(selected.type))
      return setError("Please upload an MP4, WebM or MOV video.");
    if (selected.size > MAX_VIDEO_BYTES)
      return setError("Video must be 20 MB or smaller.");

    setChecking(true);
    try {
      const duration = await readDuration(selected);
      if (duration > MAX_VIDEO_SECONDS + 0.1)
        return setError(
          `Video must be ${MAX_VIDEO_SECONDS} seconds or shorter (yours is ${duration.toFixed(1)}s).`,
        );
      if (await hasAudioTrack(selected))
        return setError(
          "Video must be soundless. Please remove the audio track and try again.",
        );
      onChange(selected);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not validate video.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="mt-[28px]">
      <h2 className="text-[12px]!">Product video (optional)</h2>
      <small className="block mt-[6px] text-[11px] text-[#828282]">
        Up to {MAX_VIDEO_SECONDS} seconds, no sound. MP4, WebM or MOV, max 20 MB.
      </small>

      {file && previewUrl ? (
        <div className="mt-[12px] flex items-start gap-[12px]">
          <video
            src={previewUrl}
            muted
            loop
            playsInline
            controls
            className="w-[160px] rounded-[12px] bg-black"
          />
          <button
            type="button"
            aria-label="Remove video"
            className="text-[#ff6565]"
            onClick={() => onChange(null)}
          >
            <Trash2 size={18} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={checking}
          onClick={() => inputRef.current?.click()}
          className="mt-[12px] flex items-center gap-[6px] rounded-[9px] bg-[#f4f4f4] px-[14px] py-[12px] text-[12px] disabled:opacity-60"
        >
          <Upload size={14} />
          {checking ? "Checking video…" : "Upload video"}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={VIDEO_TYPES.join(",")}
        hidden
        onChange={(e) => handleSelect(e.target.files?.[0])}
      />
      {error && (
        <p role="alert" className="mt-[8px] text-[11px] text-[#ff6565]">
          {error}
        </p>
      )}
    </div>
  );
}