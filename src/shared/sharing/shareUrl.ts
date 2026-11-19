import { PUBLIC_URL } from "../../core/api/config";

export function shareUrl(path: string, origin = window.location.origin) {
  const product = path.match(/^\/vendors\/([^/]+)\/products\/([^/]+)$/);
  if (product)
    return `${PUBLIC_URL}/share/products/${encodeURIComponent(product[1])}/${encodeURIComponent(product[2])}`;

  const vendor = path.match(/^\/vendors\/([^/]+)$/);
  if (vendor)
    return `${PUBLIC_URL}/share/vendors/${encodeURIComponent(vendor[1])}`;

  return new URL(path, origin).href;
}
