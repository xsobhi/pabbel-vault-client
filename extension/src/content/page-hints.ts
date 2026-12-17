/** What the page says about itself: the names it goes by, and its own icon (already loaded by the browser). */

const meta = (selector: string) => document.querySelector<HTMLMetaElement>(selector)?.content ?? "";

export function pageNames(): string[] {
  return [meta('meta[property="og:site_name"]'), meta('meta[name="application-name"]'), meta('meta[name="apple-mobile-web-app-title"]'), ...document.title.split(/\s[-–—|·•:]\s/)]
    .map((n) => n.trim()).filter(Boolean).slice(0, 6);
}

const sideOf = (link: HTMLLinkElement) => Math.max(0, ...[...(link.getAttribute("sizes") ?? "").matchAll(/(\d+)x\d+/gi)].map((m) => Number(m[1])));

/** The page's biggest linked icon, or the conventional address. */
export function pageIcon(): string {
  const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"], link[rel~="apple-touch-icon"]')).filter((l) => l.href);
  return links.sort((a, b) => sideOf(b) - sideOf(a))[0]?.href ?? `${location.origin}/favicon.ico`;
}
