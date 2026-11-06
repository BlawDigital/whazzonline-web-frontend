import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cropRectangle, exportCrop, type CropPosition } from "./cropImage";
export function ImageCropDialog({
  file,
  aspect = 1,
  onCancel,
  onConfirm,
}: {
  file: File;
  aspect?: number;
  onCancel: () => void;
  onConfirm: (cropped: File) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [position, setPosition] = useState<CropPosition>({
    zoom: 1,
    x: 0,
    y: 0,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const drag = useRef<{ x: number; y: number; position: CropPosition } | null>(
    null,
  );
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    const node = dialog.current;
    node?.showModal();
    return () => {
      URL.revokeObjectURL(url);
      node?.close();
    };
  }, [file]);
  const crop = size.width
    ? cropRectangle(size.width, size.height, aspect, position)
    : null;
  async function save() {
    if (!image.current || !crop) return;
    setBusy(true);
    setError("");
    try {
      onConfirm(await exportCrop(image.current, file, aspect, position));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to crop image.",
      );
    } finally {
      setBusy(false);
    }
  }
  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby="crop-image-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] h-fit w-[min(480px,calc(100vw-24px))] overflow-auto rounded-2xl border-0 bg-white p-5 text-[#242424] shadow-xl backdrop:bg-black/60"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="crop-image-title" className="text-lg font-semibold">
          Crop {aspect === 1 ? "product image" : "Story image"}
        </h2>
        <button
          type="button"
          disabled={busy}
          aria-label="Cancel image crop"
          onClick={onCancel}
          className="rounded-full p-2 hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>
      <p className="mb-3 text-sm text-gray-600">
        Drag the photo to position it and use Zoom to fill the frame.
        {aspect === 1
          ? " Your product listings will use this square crop."
          : " This is how your Story will look."}
      </p>
      <div
        className={`relative mx-auto touch-none overflow-hidden rounded-xl bg-gray-100 ${aspect === 1 ? "aspect-square w-full max-w-[300px]" : "aspect-[9/16] h-[min(280px,35dvh)]"} ${busy ? "" : "cursor-grab active:cursor-grabbing"}`}
        onPointerDown={(event) => {
          if (busy || !crop) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, position };
        }}
        onPointerMove={(event) => {
          if (!drag.current || !crop || busy) return;
          const frame = event.currentTarget.getBoundingClientRect();
          const dx =
            ((event.clientX - drag.current.x) * crop.width) / frame.width;
          const dy =
            ((event.clientY - drag.current.y) * crop.height) / frame.height;
          const clamp = (value: number) => Math.max(-100, Math.min(100, value));
          setPosition({
            ...position,
            x:
              size.width > crop.width
                ? clamp(
                    drag.current.position.x -
                      (dx * 200) / (size.width - crop.width),
                  )
                : 0,
            y:
              size.height > crop.height
                ? clamp(
                    drag.current.position.y -
                      (dy * 200) / (size.height - crop.height),
                  )
                : 0,
          });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <img
          ref={image}
          alt="Crop preview"
          draggable={false}
          onLoad={(event) =>
            setSize({
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
          onError={() =>
            setError(
              "This image could not be opened. Choose a PNG, JPEG, or WebP image.",
            )
          }
          className="absolute max-w-none select-none"
          style={
            crop
              ? {
                  width: `${(size.width / crop.width) * 100}%`,
                  height: `${(size.height / crop.height) * 100}%`,
                  left: `${(-crop.x / crop.width) * 100}%`,
                  top: `${(-crop.y / crop.height) * 100}%`,
                }
              : { opacity: 0 }
          }
        />
      </div>
      <div className="my-4 grid gap-3 text-sm">
        {(
          [
            ["zoom", "Zoom", 1, 5, 0.01],
            ["x", "Horizontal position", -100, 100, 1],
            ["y", "Vertical position", -100, 100, 1],
          ] as const
        ).map(([key, label, min, max, step]) => (
          <label key={key} className="grid gap-1">
            {label}
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={position[key]}
              disabled={busy}
              onChange={(event) =>
                setPosition({ ...position, [key]: Number(event.target.value) })
              }
              className="w-full accent-brand"
            />
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => setPosition({ zoom: 1, x: 0, y: 0 })}
          className="col-span-2 min-h-11 justify-self-start text-sm text-[#085E55]"
        >
          Reset
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="min-h-11 rounded-full border border-gray-200 px-3 py-2 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={busy || !crop || !!error}
          onClick={() => void save()}
          className="min-h-11 rounded-full bg-brand px-3 py-2 text-sm text-white disabled:opacity-50"
        >
          {busy ? "Preparing image…" : "Use cropped image"}
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
