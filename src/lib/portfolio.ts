import { parseVideoUrl, thumbnailUrl, type ParsedVideo } from "./video";

/** The portfolio never shows more than this many pieces. */
export const MAX_PIECES = 15;

export interface PortfolioEntry {
  title: string;
  client: string;
  category: string;
  /** YouTube, Vimeo, Adobe or Facebook player link */
  url: string;
  /** Cover image; YouTube/Vimeo fall back to the video's own thumbnail */
  cover?: string;
  /** True for tall (phone-shaped) videos */
  vertical?: boolean;
}

export interface PortfolioPiece extends PortfolioEntry {
  key: string;
  video: ParsedVideo;
  coverSrc: string;
}

/**
 * Keeps entries that can be played and have a cover, in the order given,
 * and never more than MAX_PIECES.
 */
export function buildPortfolio(entries: PortfolioEntry[]): PortfolioPiece[] {
  const pieces: PortfolioPiece[] = [];
  for (const entry of entries) {
    if (pieces.length >= MAX_PIECES) break;
    const video = parseVideoUrl(entry.url);
    if (!video) continue;
    const coverSrc = entry.cover ?? thumbnailUrl(video);
    if (!coverSrc) continue;
    pieces.push({ ...entry, video, coverSrc, key: `piece-${pieces.length}` });
  }
  return pieces;
}
