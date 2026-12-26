import { parseVideoUrl, thumbnailUrl, type ParsedVideo } from "./video";

export const PORTFOLIO_FILTERS = ["Featured", "Social", "Theater", "Art", "Brands", "Commercials"] as const;
export type PortfolioFilter = (typeof PORTFOLIO_FILTERS)[number];
export type PortfolioTag = Exclude<PortfolioFilter, "Featured">;

export interface PortfolioEntry {
  title: string;
  client: string;
  category: string;
  /** Filter tabs this piece belongs to */
  tags?: PortfolioTag[];
  /** Optional per-tab display order (lower numbers appear first within that tab) */
  tabOrder?: Partial<Record<PortfolioFilter, number>>;
  /** Optional per-tab subset of video indices (0-based) to play when opened from that tab */
  tabVideoIndices?: Partial<Record<PortfolioTag, number[]>>;
  /** Optional per-tab custom title override */
  tabTitle?: Partial<Record<PortfolioTag, string>>;
  /** Optional per-tab custom subtitle override */
  tabSubtitle?: Partial<Record<PortfolioTag, string>>;
  /** Optional per-tab cover image override */
  tabCover?: Partial<Record<PortfolioTag, string>>;
  /** Exclude from the default "Featured" tab (shown only under its assigned filter tabs) */
  hideFromFeatured?: boolean;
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
  /** Custom labels per video in a multi-video piece; defaults to "Edit 1", "Edit 2", ... */
  videoLabels?: string[];
  /** Line shown under the title instead of "client · category" */
  subtitle?: string;
  /** Optional runtime label shown in showcase & thumbnail metadata (e.g. "0:45") */
  duration?: string;
  /** Optional role credit shown in showcase & thumbnail metadata (e.g. "Lead Editor") */
  role?: string;
  /** Optional external link to the full-length video shown inside the player modal */
  fullVideoUrl?: string;
  /** Optional press feature badge/link shown under the subtitle and inside the player modal */
  press?: {
    label: string;
    url: string;
  };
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

/** Compact metadata line combining duration and role (e.g. "0:45 · Lead Editor"). */
export function pieceMeta(piece: PortfolioEntry): string | null {
  const parts = [piece.duration?.trim(), piece.role?.trim()].filter((v): v is string => Boolean(v));
  return parts.length > 0 ? parts.join(" · ") : null;
}

/** Display label for a single edit inside a multi-video piece. */
export function videoLabel(piece: PortfolioEntry, index: number): string {
  return piece.videoLabels?.[index] ?? `Edit ${index + 1}`;
}

/** Returns pieces matching the chosen portfolio filter, preserving default or per-tab order and overrides. */
export function filterPortfolio(pieces: PortfolioPiece[], filter: PortfolioFilter): PortfolioPiece[] {
  if (filter === "Featured") {
    return pieces
      .filter((piece) => !piece.hideFromFeatured)
      .sort(
        (a, b) =>
          (a.tabOrder?.Featured ?? Number.MAX_SAFE_INTEGER) -
          (b.tabOrder?.Featured ?? Number.MAX_SAFE_INTEGER),
      );
  }
  return pieces
    .filter((piece) => piece.tags?.includes(filter))
    .sort(
      (a, b) =>
        (a.tabOrder?.[filter] ?? Number.MAX_SAFE_INTEGER) -
        (b.tabOrder?.[filter] ?? Number.MAX_SAFE_INTEGER),
    )
    .map((piece) => {
      const indices = piece.tabVideoIndices?.[filter];
      const titleOverride = piece.tabTitle?.[filter];
      const subtitleOverride = piece.tabSubtitle?.[filter];
      const coverOverride = piece.tabCover?.[filter];
      if (!indices && !titleOverride && !subtitleOverride && !coverOverride) return piece;
      const filteredVideos = indices
        ? indices.map((i) => piece.videos[i]).filter((v): v is ParsedVideo => Boolean(v))
        : piece.videos;
      const filteredLabels =
        indices && piece.videoLabels ? indices.map((i) => piece.videoLabels![i] ?? `Edit ${i + 1}`) : piece.videoLabels;
      const filteredRatios =
        indices && piece.videoRatios ? indices.map((i) => piece.videoRatios![i]).filter((r): r is string => Boolean(r)) : piece.videoRatios;
      return {
        ...piece,
        ...(titleOverride !== undefined ? { title: titleOverride } : {}),
        ...(subtitleOverride !== undefined ? { subtitle: subtitleOverride } : {}),
        ...(coverOverride !== undefined ? { coverSrc: coverOverride } : {}),
        videos: filteredVideos,
        video: filteredVideos[0] ?? null,
        ...(filteredLabels !== undefined ? { videoLabels: filteredLabels } : {}),
        ...(filteredRatios !== undefined ? { videoRatios: filteredRatios } : {}),
      };
    });
}
