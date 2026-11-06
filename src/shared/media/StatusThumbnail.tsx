import { MediaImage } from "./MediaImage";
import { resolveMediaUrl } from "./resolveMediaUrl";

export function StatusThumbnail({
  src,
  video = false,
}: {
  src?: string | null;
  video?: boolean;
}) {
  return video ? (
    <video
      src={resolveMediaUrl(src)}
      muted
      playsInline
      preload="metadata"
      className="size-full object-cover"
      onLoadedMetadata={(event) => {
        const node = event.currentTarget;
        if (Number.isFinite(node.duration) && node.duration > 0)
          node.currentTime = Math.max(0, node.duration - 0.1);
      }}
    />
  ) : (
    <MediaImage
      src={src}
      kind="product"
      alt=""
      className="size-full object-cover"
    />
  );
}
