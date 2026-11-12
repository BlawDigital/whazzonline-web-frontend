import { Camera, X } from "lucide-react";
import { fieldClass, panelClass } from "./OfferShared";
export function OfferContentFields({
  name,
  description,
  onName,
  onDescription,
  urls,
  files,
  previews,
  onUrls,
  onFiles,
  onError,
}: {
  name: string;
  description: string;
  onName: (v: string) => void;
  onDescription: (v: string) => void;
  urls: string[];
  files: File[];
  previews: string[];
  onUrls: (v: string[]) => void;
  onFiles: (v: File[]) => void;
  onError: (v: string) => void;
}) {
  return (
    <div className={`${panelClass} space-y-8`}>
      <label className="block text-xs">
        Offer headline
        <input
          className={fieldClass}
          maxLength={60}
          value={name}
          onChange={(e) => onName(e.target.value)}
          placeholder={'e.g. "50% off all ankara fabric this weekend only"'}
        />
        <span className="mt-2 block text-[11px]">{name.length} of 60 characters</span>
      </label>
      <label className="block text-xs">
        Offer description <span className="text-gray-400">(optional)</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          maxLength={200}
          value={description}
          onChange={(e) => onDescription(e.target.value)}
          placeholder="type here"
        />
        <span className="mt-2 block text-[11px]">{description.length} of 200 characters</span>
      </label>
      <div>
        <h3 className="mb-4 text-xs">Media</h3>
        <div className="flex flex-wrap gap-2">
          {urls.length + files.length < 5 && (
            <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg bg-[#f7f7f7] text-[10px] font-semibold text-gray-400">
              <Camera size={22} />
              ADD PHOTO
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const incoming = Array.from(e.target.files || []);
                  e.target.value = "";
                  if (
                    incoming.some(
                      (f) =>
                        !["image/jpeg", "image/png", "image/webp"].includes(
                          f.type,
                        ) || f.size > 5 * 1024 * 1024,
                    )
                  ) {
                    onError("Choose JPEG, PNG or WebP photos up to 5 MB each.");
                    return;
                  }
                  if (incoming.length + files.length + urls.length > 5) {
                    onError("You can add up to 5 photos.");
                    return;
                  }
                  onFiles([...files, ...incoming]);
                  onError("");
                }}
              />
            </label>
          )}
          {[...urls, ...previews].map((url, i) => (
            <div key={url} className="relative h-20 w-20">
              <img
                src={url}
                alt={`Offer photo ${i + 1}`}
                className="h-full w-full rounded-lg object-cover"
              />
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                className="absolute -right-1 -top-1 rounded-full bg-white p-1 shadow"
                onClick={() =>
                  i < urls.length
                    ? onUrls(urls.filter((_, n) => n !== i))
                    : onFiles(files.filter((_, n) => n !== i - urls.length))
                }
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] text-gray-400">
          Up to 5 photos. Your product image is used if no photo is added.
        </p>
      </div>
    </div>
  );
}
