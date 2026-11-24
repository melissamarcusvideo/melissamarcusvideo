import { Play } from "lucide-react";
import type { PortfolioPiece } from "@/lib/portfolio";

interface Props {
  piece: PortfolioPiece;
  index: number;
  onPlay: () => void;
}

export function VideoCard({ piece, index, onPlay }: Props) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <button
      type="button"
      onClick={onPlay}
      className="group block w-full cursor-pointer text-left animate-rise focus-visible:outline-none"
      style={{ animationDelay: `${120 + index * 70}ms` }}
      aria-label={`Play ${piece.title} for ${piece.client}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-muted ring-offset-4 ring-offset-background transition-shadow duration-500 ease-soft group-hover:shadow-lift group-focus-visible:ring-2 group-focus-visible:ring-ring">
        <img
          src={piece.coverSrc}
          alt=""
          loading={index < 2 ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-500 ease-soft group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-background/90 text-foreground backdrop-blur-sm">
            <Play className="ml-0.5 h-5 w-5 fill-current" strokeWidth={0} />
          </span>
        </span>
      </div>
      <div className="mt-4 flex items-baseline gap-4">
        <span className="eyebrow tabular-nums">{number}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-2xl leading-tight text-foreground">{piece.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {piece.client} <span aria-hidden>·</span> {piece.category}
          </p>
        </div>
      </div>
    </button>
  );
}
