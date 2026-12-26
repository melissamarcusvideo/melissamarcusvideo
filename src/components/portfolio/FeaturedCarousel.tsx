import { ArrowUpRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { pieceMeta, pieceSubtitle, type PortfolioPiece } from "@/lib/portfolio";
import { isVerticalVideo } from "@/lib/video";
import { cn } from "@/lib/utils";

interface Props {
  pieces: PortfolioPiece[];
  onPlay: (piece: PortfolioPiece) => void;
  /** Disable carousel arrow-key navigation while the video modal is open */
  paused?: boolean;
}

export function FeaturedCarousel({ pieces, onPlay, paused = false }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = pieces.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activePiece = pieces[safeIndex];
  const nextPiece = count > 1 ? pieces[(safeIndex + 1) % count] : undefined;

  const step = (delta: number) => {
    if (count <= 1) return;
    setActiveIndex((current) => (current + delta + count) % count);
  };

  useEffect(() => {
    if (paused || count <= 1) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) => (current - 1 + count) % count);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((current) => (current + 1) % count);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [count, paused]);

  if (!activePiece) return null;

  const playable = activePiece.videos.length > 0;
  const currentNum = String(safeIndex + 1).padStart(2, "0");
  const totalNum = String(count).padStart(2, "0");
  const activeMeta = pieceMeta(activePiece);
  const firstRatio =
    activePiece.videoRatios?.[0] ??
    activePiece.ratio ??
    (activePiece.vertical || (activePiece.video ? isVerticalVideo(activePiece.video) : false) ? "9/16" : undefined);
  const isVerticalStage = Boolean(firstRatio);
  const stageAspectStyle = firstRatio ? { aspectRatio: firstRatio.replace("/", " / ") } : undefined;

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      step(diff < 0 ? 1 : -1);
    }
  };

  const navButtonClass =
    "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-foreground/20 bg-card/85 text-foreground transition-colors hover:border-champagne hover:bg-card hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <div
      className="mt-10 animate-rise"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured work showcase"
    >
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Main cinematic stage — smoothly adapts between 16:9 widescreen and centered vertical framing */}
        <div
          className="relative lg:col-span-8"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            disabled={!playable}
            onClick={() => playable && onPlay(activePiece)}
            aria-label={`Play ${activePiece.title}`}
            className={cn(
              "group relative flex aspect-[16/10] w-full cursor-pointer items-center justify-center overflow-hidden rounded-sm border border-border/70 bg-[#0d0d10] text-left transition-all duration-500 ease-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background disabled:cursor-default",
              isVerticalStage ? "p-3 sm:p-5" : "p-0",
            )}
          >
            <div
              style={stageAspectStyle}
              className={cn(
                "relative overflow-hidden transition-all duration-500 ease-soft",
                isVerticalStage
                  ? "h-full w-auto max-w-full rounded-sm border border-border/70 bg-muted shadow-2xl"
                  : "h-full w-full bg-muted",
              )}
            >
              <img
                key={activePiece.key}
                src={activePiece.coverSrc}
                alt={activePiece.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.02] animate-in fade-in duration-300"
              />
            </div>
            {activePiece.videos.length > 1 && (
              <span className="absolute right-4 top-4 rounded-full border border-foreground/15 bg-background/80 px-3 py-1 font-sans text-xs font-medium tracking-wide text-foreground/90 backdrop-blur-sm tabular-nums">
                {activePiece.videos.length} edits
              </span>
            )}
            {isVerticalStage && (
              <span className="absolute left-4 top-4 rounded-full border border-champagne/30 bg-background/80 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-champagne backdrop-blur-sm">
                {firstRatio === "4/5" ? "4:5 Social" : "9:16 Vertical"}
              </span>
            )}
            {playable && (
              <span className="absolute inset-0 flex items-center justify-center bg-background/10 transition-colors duration-500 ease-soft group-hover:bg-background/20">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-foreground/25 bg-background/85 text-foreground shadow-lg backdrop-blur-md transition-all duration-300 ease-soft group-hover:scale-105 group-hover:border-champagne group-hover:text-champagne sm:h-20 sm:w-20">
                  <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" strokeWidth={0} />
                </span>
              </span>
            )}
          </button>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous featured film"
                className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-foreground/20 bg-background/75 text-foreground backdrop-blur-md transition-colors hover:border-champagne hover:bg-background/95 hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next featured film"
                className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-foreground/20 bg-background/75 text-foreground backdrop-blur-md transition-colors hover:border-champagne hover:bg-background/95 hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Editorial placard & controls */}
        <div className="flex flex-col justify-between lg:col-span-4 lg:py-2">
          <div key={activePiece.key} className="animate-in fade-in duration-300">
            <div className="flex items-center gap-3">
              <span className="eyebrow text-champagne tabular-nums">
                {currentNum} / {totalNum}
              </span>
              <span className="h-px w-6 bg-border" aria-hidden />
              <span className="eyebrow">{activePiece.category}</span>
            </div>

            {activeMeta && (
              <div className="mt-3">
                <span className="inline-flex items-center rounded-full border border-border/80 bg-card/70 px-3 py-1 font-sans text-[11px] font-medium tracking-wide text-muted-foreground tabular-nums">
                  {activeMeta}
                </span>
              </div>
            )}

            <h3 className="mt-4 font-display text-4xl leading-[1.06] tracking-tight text-foreground sm:text-5xl">
              {activePiece.title}
            </h3>

            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {pieceSubtitle(activePiece)}
            </p>

            {activePiece.press && (
              <div className="mt-4">
                <a
                  href={activePiece.press.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/press inline-flex items-center gap-1.5 font-sans text-xs font-medium tracking-wide text-champagne underline-offset-4 hover:underline"
                >
                  {activePiece.press.label}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-soft group-hover/press:-translate-y-0.5 group-hover/press:translate-x-0.5" />
                </a>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {playable && (
              <button
                type="button"
                onClick={() => onPlay(activePiece)}
                className="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full bg-primary px-6 font-sans text-sm font-medium text-primary-foreground transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:bg-champagne hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <Play className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
                Play film
              </button>
            )}
            {count > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous film"
                  className={navButtonClass}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next film"
                  className={navButtonClass}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {nextPiece && (
            <button
              type="button"
              onClick={() => step(1)}
              className="group/next mt-8 flex cursor-pointer items-center justify-between border-t border-border/70 pt-4 text-left transition-colors hover:border-champagne/40 focus-visible:outline-none"
            >
              <div className="min-w-0 pr-3">
                <span className="eyebrow block">Up next</span>
                <span className="mt-1 block truncate font-display text-lg text-foreground/85 transition-colors group-hover/next:text-champagne">
                  {nextPiece.title}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-soft group-hover/next:translate-x-0.5 group-hover/next:text-champagne" />
            </button>
          )}
        </div>
      </div>

      {/* Filmstrip thumbnail selector */}
      {count > 1 && (
        <div
          className={cn(
            "mt-8 grid gap-2.5 sm:gap-3",
            count === 9 ? "grid-cols-3 sm:grid-cols-9" : "grid-cols-4 sm:grid-cols-8",
          )}
          role="tablist"
          aria-label="Choose a featured film"
        >
          {pieces.map((piece, i) => {
            const isActive = i === safeIndex;
            const thumbNum = String(i + 1).padStart(2, "0");
            const thumbMeta = pieceMeta(piece);
            return (
              <button
                key={piece.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${thumbNum} ${piece.title}${thumbMeta ? ` (${thumbMeta})` : ""}`}
                onClick={() => setActiveIndex(i)}
                className="group cursor-pointer text-left focus-visible:outline-none"
              >
                <div
                  className={cn(
                    "relative aspect-[4/3] overflow-hidden rounded-sm border transition-all duration-300",
                    isActive
                      ? "border-champagne ring-1 ring-champagne/60 opacity-100"
                      : "border-border/60 opacity-45 hover:border-champagne/60 hover:opacity-85",
                  )}
                >
                  <img
                    src={piece.coverSrc}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  {piece.duration && (
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-background/85 px-1.5 py-0.5 font-sans text-[9px] font-medium leading-none tracking-wide text-foreground/90 backdrop-blur-sm tabular-nums">
                      {piece.duration}
                    </span>
                  )}
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span
                    className={cn(
                      "font-sans text-[10px] tracking-[0.14em] tabular-nums transition-colors",
                      isActive ? "text-champagne" : "text-muted-foreground group-hover:text-champagne",
                    )}
                  >
                    {thumbNum}
                  </span>
                  <span
                    className={cn(
                      "hidden truncate font-sans text-[11px] transition-colors lg:inline",
                      isActive ? "text-champagne" : "text-muted-foreground group-hover:text-champagne",
                    )}
                  >
                    {piece.title}
                  </span>
                </div>
                {thumbMeta && (
                  <p
                    className={cn(
                      "mt-0.5 hidden truncate font-sans text-[10px] tracking-wide tabular-nums transition-colors lg:block",
                      isActive ? "text-foreground/70" : "text-muted-foreground/70 group-hover:text-muted-foreground",
                    )}
                  >
                    {thumbMeta}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
