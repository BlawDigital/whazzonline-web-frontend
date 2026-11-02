import { useEffect, useRef, useState } from "react";

export function ProductVideoField({
  file,
  onChange,
  onError,
}: {
  file?: File;
  onChange: (file?: File) => void;
  onError: (message: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [checking, setChecking] = useState(false);
  const revision = useRef(0);
  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const value = URL.createObjectURL(file);
    setUrl(value);
    return () => URL.revokeObjectURL(value);
  }, [file]);
  useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  async function select(file?: File) {
    const version = ++revision.current;
    if (!file) return;
    if (
      !["video/mp4", "video/webm", "video/quicktime"].includes(file.type) ||
      file.size > 50 * 1024 * 1024
    ) {
      onError("Choose an MP4, WebM, or MOV video up to 50 MB.");
      return;
    }
    const value = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    setChecking(true);
    try {
      const duration = await new Promise<number>((resolve, reject) => {
        const timeout = window.setTimeout(
          () =>
            reject(
              new Error(
                "We couldn't read this video. Please choose another file.",
              ),
            ),
          15000,
        );
        video.onloadedmetadata = () => {
          clearTimeout(timeout);
          resolve(video.duration);
        };
        video.onerror = () => {
          clearTimeout(timeout);
          reject(
            new Error(
              "We couldn't read this video. Please choose another file.",
            ),
          );
        };
        video.src = value;
      });
      if (version !== revision.current) return;
      if (!Number.isFinite(duration) || duration <= 0 || duration > 7.1)
        throw new Error("Choose a video no longer than 7 seconds.");
      onError("");
      onChange(file);
    } catch (cause) {
      if (version === revision.current)
        onError(
          cause instanceof Error ? cause.message : "Unable to read this video.",
        );
    } finally {
      URL.revokeObjectURL(value);
      video.removeAttribute("src");
      video.load();
      if (version === revision.current) setChecking(false);
    }
  }
  return (
    <div className="mt-6 rounded-xl border border-gray-200 p-4">
      <label className="block text-sm font-medium">
        Product video (optional)
        <input
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          disabled={checking}
          className="mt-3 block w-full min-w-0 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-[#085e55] file:px-4 file:py-3 file:text-white"
          onChange={(event) => {
            void select(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      <p className="mt-2 text-xs leading-5 text-gray-500">
        Up to 7 seconds and 50 MB. Audio is removed when the video is uploaded.
      </p>
      {checking && (
        <p role="status" className="mt-2 text-sm">
          Checking video…
        </p>
      )}
      {url && (
        <>
          <video
            src={url}
            controls
            muted
            playsInline
            className="mt-3 aspect-square w-full rounded-lg bg-gray-50 object-contain"
          />
          <button
            type="button"
            className="mt-2 min-h-11 text-sm text-red-600"
            onClick={() => onChange(undefined)}
          >
            Remove video
          </button>
        </>
      )}
    </div>
  );
}
