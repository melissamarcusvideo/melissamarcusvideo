import { parseVideoUrl, thumbnailUrl, type ParsedVideo } from "./video";

export interface PortfolioEntry {
  title: string;
  client: string;
  category: string;
  /** YouTube, Vimeo, Adobe or Facebook player link; omit until the video is ready */
  url?: string;
  /** Additional edits that play inside the same portfolio piece */
  additionalUrls?: string[];
  /** Cover image; YouTube/Vimeo fall back to the video's own thumbnail */
  cover?: string;
  /** Adds a hairline border and soft shadow to covers that blend into the page */
  coverFrame?: boolean;
  /** True for tall (phone-shaped) videos */
  vertical?: boolean;
  /** Player shape for tall videos, e.g. "9/16" or "4/5"; defaults to 9/16 */
  ratio?: string;
  /** Player shape per video, in the same order as the piece's videos; wins over `ratio` */
  videoRatios?: string[];
  /** Line shown under the title instead of "client · category" */
  subtitle?: string;
}

export interface PortfolioPiece extends PortfolioEntry {
  key: string;
  /** Null for a piece whose video has not been added yet */
  video: ParsedVideo | null;
  videos: ParsedVideo[];
  coverSrc: string;
}

/**
 * Keeps entries that can be played and have a cover, in the order given.
 * An entry with no link at all is kept as a coming-soon tile; a link we cannot
 * play is dropped.
 */
export function buildPortfolio(entries: PortfolioEntry[]): PortfolioPiece[] {
  const pieces: PortfolioPiece[] = [];
  for (const entry of entries) {
    const url = entry.url?.trim();
    const primary = url ? parseVideoUrl(url) : null;
    const extras = (entry.additionalUrls ?? [])
      .map(parseVideoUrl)
      .filter((video): video is ParsedVideo => video !== null);
    const videos = primary ? [primary, ...extras] : extras;
    const hasLink = Boolean(url) || (entry.additionalUrls?.length ?? 0) > 0;
    if (hasLink && videos.length === 0) continue;
    const first = videos[0];
    const coverSrc = entry.cover ?? (first ? thumbnailUrl(first) : null);
    if (!coverSrc) continue;
    pieces.push({ ...entry, video: first ?? null, videos, coverSrc, key: `piece-${pieces.length}` });
  }
  return pieces;
}

/** The line shown under a piece's title: a custom subtitle, or "client · category". */
export function pieceSubtitle(piece: PortfolioEntry): string {
  return piece.subtitle ?? `${piece.client} · ${piece.category}`;
}
