export function shareUrl(path: string, origin = window.location.origin) {
  return new URL(path, origin).href;
}
