export function referralShareLink(value: string, origin: string) {
  try {
    const incoming = new URL(value);
    if (!/^\/ref\/[a-zA-Z0-9_-]{8,64}\/?$/.test(incoming.pathname)) return "";
    return new URL(incoming.pathname, origin).href;
  } catch {
    return "";
  }
}
