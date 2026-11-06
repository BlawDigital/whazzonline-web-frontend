import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Crop, Images, RefreshCw, Trash2, X } from "lucide-react";
import { useProductCamera } from "../hooks/useProductCamera";
import { ImageCropDialog } from "../../../shared/media/ImageCropDialog";

function PhotoPreview({
  file,
  className = "",
}: {
  file: File;
  className?: string;
}) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={image} alt="Product photo" className={className} />;
}

export default function AddProductPhotosPage() {
  const { videoRef, cameraError, startCamera, stopCamera, switchCamera } =
    useProductCamera();
  const navigate = useNavigate();
  const gallery = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [cameraStarted, setCameraStarted] = useState(false);
  const [selected, setSelected] = useState(0);
  const [queue, setQueue] = useState<File[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState("");
  const queuePhotos = (files: File[]) => {
    if (photos.length + files.length > 5) {
      setError("Add up to five product photos.");
      return;
    }
    if (
      files.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 50 * 1024 * 1024,
      )
    ) {
      setError("Choose JPEG, PNG, or WebP photos up to 50 MB each.");
      return;
    }
    stopCamera();
    setCameraStarted(false);
    setError("");
    setEditing(null);
    setQueue(files);
  };
  async function capture() {
    if (!cameraStarted) {
      setCameraStarted(await startCamera("environment"));
      return;
    }
    const video = videoRef.current;
    if (!video?.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Unable to take this photo. Try your gallery.");
      return;
    }
    context.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob)
          queuePhotos([
            new File([blob], `product-${Date.now()}.jpg`, {
              type: "image/jpeg",
            }),
          ]);
        else setError("Unable to take this photo. Please try again.");
      },
      "image/jpeg",
      0.92,
    );
  }
  return (
    <main className="fixed inset-0 z-[60] flex flex-col bg-[#1B2524] text-white">
      <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          aria-label="Close photo selection"
          onClick={() => {
            stopCamera();
            navigate("/seller/shop");
          }}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10"
        >
          <X size={22} />
        </button>
        <h1 className="text-center text-base font-semibold">Product photos</h1>
        <button
          type="button"
          disabled={!photos.length || !!queue.length}
          onClick={() => {
            stopCamera();
            navigate("/seller/products/new", { state: { images: photos } });
          }}
          className="min-h-11 rounded-full bg-white px-5 text-sm font-semibold text-[#085E55] disabled:opacity-40"
        >
          Next
        </button>
      </header>
      <section className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black px-4">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`absolute inset-0 size-full object-contain ${cameraStarted ? "block" : "hidden"}`}
        />
        {!cameraStarted &&
          (photos[selected] ? (
            <div className="w-full max-w-lg">
              <PhotoPreview
                file={photos[selected]}
                className="aspect-square w-full rounded-xl object-contain"
              />
              <div className="mt-3 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(selected);
                    setQueue([photos[selected]]);
                  }}
                  className="flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm text-[#085E55]"
                >
                  <Crop size={17} /> Adjust crop
                </button>
                <button
                  type="button"
                  aria-label={`Remove photo ${selected + 1}`}
                  onClick={() => {
                    setPhotos(photos.filter((_, index) => index !== selected));
                    setSelected(0);
                  }}
                  className="grid size-11 place-items-center rounded-full bg-white/15"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-sm p-5 text-center">
              <Camera size={44} className="mx-auto mb-4" />
              <p className="font-semibold">Show your product at its best</p>
              <p className="mt-2 text-sm text-white/75">
                Take a photo or choose from your gallery. Then crop each photo
                to fit the product listing.
              </p>
            </div>
          ))}
      </section>
      {(error || cameraError) && (
        <p role="alert" className="shrink-0 bg-red-950 px-4 py-3 text-sm">
          {error || cameraError}
        </p>
      )}
      {!cameraStarted && photos.length > 0 && (
        <div className="flex shrink-0 justify-center gap-2 overflow-x-auto p-3">
          {photos.map((photo, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Select photo ${index + 1}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className={`size-12 shrink-0 overflow-hidden rounded-lg border-2 ${selected === index ? "border-green-400" : "border-transparent"}`}
            >
              <PhotoPreview file={photo} className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <footer className="flex shrink-0 items-center justify-around gap-3 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4">
        <button
          type="button"
          disabled={photos.length >= 5}
          onClick={() => gallery.current?.click()}
          className="flex min-h-14 flex-col items-center gap-1 text-xs disabled:opacity-40"
        >
          <Images size={25} />
          Gallery
        </button>
        <button
          type="button"
          disabled={photos.length >= 5}
          aria-label={cameraStarted ? "Take photo" : "Open camera"}
          onClick={() => void capture()}
          className="grid size-16 place-items-center rounded-full border-4 border-white bg-white/20 disabled:opacity-40"
        >
          <span className="size-11 rounded-full bg-white" />
        </button>
        <button
          type="button"
          disabled={!cameraStarted}
          onClick={() => void switchCamera()}
          className="flex min-h-14 flex-col items-center gap-1 text-xs disabled:opacity-40"
        >
          <RefreshCw size={25} />
          Switch
        </button>
      </footer>
      <input
        ref={gallery}
        type="file"
        aria-label="Choose product photos"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length) queuePhotos(files);
        }}
      />
      {queue[0] && (
        <ImageCropDialog
          key={queue[0].name + queue.length}
          file={queue[0]}
          onCancel={() => {
            setQueue(queue.slice(1));
            setEditing(null);
          }}
          onConfirm={(file) => {
            if (editing !== null)
              setPhotos(
                photos.map((photo, index) =>
                  index === editing ? file : photo,
                ),
              );
            else {
              setSelected(photos.length);
              setPhotos([...photos, file]);
            }
            setEditing(null);
            setQueue(queue.slice(1));
          }}
        />
      )}
    </main>
  );
}
