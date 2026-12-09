import { parseVideoUrl, thumbnailUrl, type ParsedVideo } from "./video";

export interface PortfolioEntry {
  title: string;
  client: string;
  category: string;
  /** YouTube, Vimeo, Adobe or Facebook player link */
  url: string;
  /** Additional edits that play inside the same portfolio piece */
  additionalUrls?: string[];
  /** Cover image; YouTube/Vimeo fall back to the video's own thumbnail */
  cover?: string;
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
  video: ParsedVideo;
  videos: ParsedVideo[];
  coverSrc: string;
}

/**
 * Keeps entries that can be played and have a cover, in the order given.
 */
export function buildPortfolio(entries: PortfolioEntry[]): PortfolioPiece[] {
  const pieces: PortfolioPiece[] = [];
  for (const entry of entries) {
    const video = parseVideoUrl(entry.url);
    if (!video) continue;
    const additionalVideos = (entry.additionalUrls ?? [])
      .map(parseVideoUrl)
      .filter((additionalVideo): additionalVideo is ParsedVideo => additionalVideo !== null);
    const coverSrc = entry.cover ?? thumbnailUrl(video);
    if (!coverSrc) continue;
    pieces.push({ ...entry, video, videos: [video, ...additionalVideos], coverSrc, key: `piece-${pieces.length}` });
  }
  return pieces;
}

/** The line shown under a piece's title: a custom subtitle, or "client · category". */
export function pieceSubtitle(piece: PortfolioEntry): string {
  return piece.subtitle ?? `${piece.client} · ${piece.category}`;
}
