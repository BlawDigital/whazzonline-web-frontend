import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getPageMetadata } from "./pageMetadata";

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

export function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const metadata = getPageMetadata(pathname);
    const siteOrigin = new URL(
      import.meta.env.VITE_PUBLIC_SITE_URL || "https://whazzonline.com",
    ).origin;
    const pageUrl = new URL(pathname, siteOrigin).href;
    document.title = metadata.title;
    setMeta("name", "description", metadata.description);
    setMeta("name", "robots", metadata.robots);
    setMeta("property", "og:title", metadata.title);
    setMeta("property", "og:description", metadata.description);
    setMeta("property", "og:url", pageUrl);
    setMeta("property", "og:image", `${siteOrigin}/social-preview.png`);
    setMeta("name", "twitter:title", metadata.title);
    setMeta("name", "twitter:description", metadata.description);
    setMeta("name", "twitter:image", `${siteOrigin}/social-preview.png`);
    let canonical = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = pageUrl;
  }, [pathname]);
  return null;
}
