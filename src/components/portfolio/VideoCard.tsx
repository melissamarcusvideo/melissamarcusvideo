import { Play } from "lucide-react";
import { pieceSubtitle, type PortfolioPiece } from "@/lib/portfolio";

interface Props {
  piece: PortfolioPiece;
  index: number;
  variant?: "landscape" | "reel";
  onPlay: () => void;
}

export function VideoCard({ piece, index, variant = "landscape", onPlay }: Props) {
  const number = String(index + 1).padStart(2, "0");
  const playable = piece.videos.length > 0;
  const isReel = variant === "reel";
  const delay = { animationDelay: `${120 + index * 70}ms` };

  const tile = (
    <>
      <div
        className={`relative overflow-hidden bg-muted ring-offset-4 ring-offset-background group-focus-visible:ring-2 group-focus-visible:ring-ring ${
          isReel ? "aspect-[9/16] rounded-md border border-border/50" : "aspect-[4/3] rounded-sm"
        } ${!isReel && piece.coverFrame ? "border border-border" : ""}`}
      >
        <img
          src={piece.coverSrc}
          alt=""
          loading={index < 2 ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.02]"
        />
        {isReel && piece.videos.length > 1 && (
          <span className="absolute right-3 top-3 rounded-full border border-foreground/15 bg-background/75 px-2.5 py-1 font-sans text-[11px] font-medium tracking-wide text-foreground/90 backdrop-blur-sm tabular-nums">
            {piece.videos.length} edits
          </span>
        )}
        {playable && (
          <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-500 ease-soft group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-foreground/20 bg-background/90 text-foreground backdrop-blur-sm">
              <Play className="ml-0.5 h-5 w-5 fill-current" strokeWidth={0} />
            </span>
          </span>
        )}
      </div>
      <div className={isReel ? "mt-3.5 flex items-baseline gap-3" : "mt-4 flex items-baseline gap-4"}>
        <span className="eyebrow tabular-nums">{number}</span>
        <div className="min-w-0 flex-1">
          <h3
            className={`font-display leading-tight tracking-tight text-foreground transition-colors group-hover:text-champagne ${
              isReel ? "text-xl sm:text-2xl" : "text-2xl"
            }`}
          >
            {piece.title}
          </h3>
          <p className={isReel ? "mt-1 text-xs text-muted-foreground sm:text-sm" : "mt-1 text-sm text-muted-foreground"}>
            {pieceSubtitle(piece)}
          </p>
        </div>
      </div>
    </>
  );

  if (!playable) {
    return (
      <div className="block w-full text-left animate-rise" style={delay}>
        {tile}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onPlay}
      className="group block w-full cursor-pointer text-left animate-rise focus-visible:outline-none"
      style={delay}
      aria-label={`Play ${piece.title}${piece.subtitle ? "" : ` for ${piece.client}`}`}
    >
      {tile}
    </button>
  );
}
