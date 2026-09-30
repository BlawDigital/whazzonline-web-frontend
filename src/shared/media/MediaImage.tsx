import { useState, type ImgHTMLAttributes } from "react";

import avatarPlaceholder from "../../assets/placeholders/avatar.svg";
import productPlaceholder from "../../assets/placeholders/product.svg";
import vendorPlaceholder from "../../assets/placeholders/vendor.svg";
import { resolveMediaUrl } from "./resolveMediaUrl";

type MediaKind = "avatar" | "product" | "vendor";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string | null;
  kind: MediaKind;
};

const placeholders: Record<MediaKind, string> = {
  avatar: avatarPlaceholder,
  product: productPlaceholder,
  vendor: vendorPlaceholder,
};

export function MediaImage({ src, kind, onError, ...props }: Props) {
  const resolved = resolveMediaUrl(src);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const fallback = placeholders[kind];

  return (
    <img
      {...props}
      src={resolved && failedSource !== resolved ? resolved : fallback}
      onError={(event) => {
        if (event.currentTarget.getAttribute("src") !== fallback) {
          setFailedSource(resolved);
        }
        onError?.(event);
      }}
    />
  );
}
