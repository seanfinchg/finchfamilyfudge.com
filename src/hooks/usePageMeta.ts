// src/hooks/usePageMeta.ts
// Sets the title, meta description, canonical link and Open Graph tags for the current
// route. index.html carries the same tags with site-wide defaults for crawlers without JS.
import { useEffect } from "react";
import { useLocation } from "react-router";
import { absoluteUrl, DEFAULT_DESCRIPTION, DEFAULT_IMAGE, pageTitle } from "../lib/meta";

interface PageMeta {
  /** Page name; the site name is appended. Leave out for the home page. */
  title?: string;
  description?: string;
  /** Root-relative JPEG or PNG for link previews. */
  image?: string;
  type?: "website" | "product";
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

export function usePageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  type = "website",
}: PageMeta): void {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = pageTitle(title);
    const url = absoluteUrl(pathname);
    document.title = fullTitle;
    setMeta("name", "description", description);
    setCanonical(url);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", absoluteUrl(image));
    setMeta("property", "og:type", type);
  }, [title, description, image, type, pathname]);
}
