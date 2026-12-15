export type VideoProvider = "youtube" | "vimeo" | "embed";

export interface ParsedVideo {
  provider: VideoProvider;
  /** Video id for YouTube/Vimeo; the full player link for other embeds */
  id: string;
  /** Optional privacy hash for unlisted Vimeo videos */
  hash?: string;
}

/** Other players we can show as-is (Adobe Portfolio video, Facebook video). */
const EMBED_HOSTS = ["www-ccv.adobe.io", "facebook.com"];

/** Turns a YouTube, Vimeo, Adobe or Facebook player link into something we can play. */
export function parseVideoUrl(url: string): ParsedVideo | null {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");

  if (host === "youtu.be") {
    const id = u.pathname.slice(1).split("/")[0];
    return id ? { provider: "youtube", id } : null;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const v = u.searchParams.get("v");
    if (v) return { provider: "youtube", id: v };
    const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/);
    return m?.[1] ? { provider: "youtube", id: m[1] } : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/(?:^|\/)(\d{6,})(?:\/([a-zA-Z0-9]+))?(?:\/|$)/);
    if (!m?.[1]) return null;
    const hash = m[2] ?? u.searchParams.get("h") ?? undefined;
    return hash ? { provider: "vimeo", id: m[1], hash } : { provider: "vimeo", id: m[1] };
  }
  if (EMBED_HOSTS.includes(host) || EMBED_HOSTS.includes(u.hostname.toLowerCase())) {
    return { provider: "embed", id: u.toString() };
  }
  return null;
}

/** True for players that only ever show tall, phone-shaped video (Facebook reels). */
export function isVerticalVideo(v: ParsedVideo): boolean {
  if (v.provider !== "embed") return false;
  try {
    const href = new URL(v.id).searchParams.get("href") ?? "";
    return /facebook\.com\/reels?\//.test(href);
  } catch {
    return false;
  }
}

export function embedUrl(v: ParsedVideo): string {
  if (v.provider === "youtube")
    return `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&mute=0&rel=0&modestbranding=1`;
  if (v.provider === "vimeo") {
    const h = v.hash ? `h=${encodeURIComponent(v.hash)}&` : "";
    return `https://player.vimeo.com/video/${v.id}?${h}autoplay=1&muted=0&title=0&byline=0&portrait=0`;
  }
  const url = new URL(v.id);
  url.searchParams.set("mute", "0");
  return url.toString();
}

/** Automatic cover image, when the provider offers one. */
export function thumbnailUrl(v: ParsedVideo): string | null {
  if (v.provider === "youtube") return `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
  if (v.provider === "vimeo") return `https://vumbnail.com/${v.id}.jpg`;
  return null;
}
