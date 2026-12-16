import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useEffect, useState } from "react";
import { embedUrl, isVerticalVideo, parseVideoUrl, type ParsedVideo } from "@/lib/video";
import { pieceSubtitle, videoLabel, type PortfolioPiece } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

interface Props {
  piece: PortfolioPiece | null;
  onClose: () => void;
}

/** Player frame sized to the video's own shape: landscape by default, tall when told or a reel. */
function playerFrame(piece: PortfolioPiece, video: ParsedVideo, index: number) {
  const ratio =
    piece.videoRatios?.[index] ?? piece.ratio ?? (piece.vertical || isVerticalVideo(video) ? "9/16" : undefined);
  const [w, h] = (ratio ?? "").split("/").map(Number);
  if (!w || !h) return { className: "aspect-video max-w-6xl", style: undefined };
  return {
    className: "max-h-[62vh]",
    style: { aspectRatio: `${w} / ${h}`, maxWidth: `min(100%, ${((62 * w) / h).toFixed(3)}vh)` },
  };
}

/** Mobile browsers block unmuted iframe autoplay; disable autoplay on phones so tapping Play starts with sound on. */
function shouldAutoplay(): boolean {
  if (typeof window === "undefined") return true;
  const coarseTouch = window.matchMedia?.("(hover: none) and (pointer: coarse)").matches ?? false;
  const mobileUa = /iPhone|iPad|iPod|Android/i.test(window.navigator.userAgent);
  return !(coarseTouch || mobileUa);
}

function PlayerContent({ piece }: { piece: PortfolioPiece }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showingFullVideo, setShowingFullVideo] = useState(false);
  const autoplay = shouldAutoplay();
  const fullVideo = piece.fullVideoUrl ? parseVideoUrl(piece.fullVideoUrl) : null;
  const activeVideo =
    showingFullVideo && fullVideo ? fullVideo : (piece.videos[activeIndex] ?? piece.video);
  const editCount = piece.videos.length;
  const hasMultipleEdits = editCount > 1;

  useEffect(() => {
    if (!hasMultipleEdits || showingFullVideo) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) => (current - 1 + editCount) % editCount);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((current) => (current + 1) % editCount);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editCount, hasMultipleEdits, showingFullVideo]);

  if (!activeVideo) return null;
  const goToEdit = (index: number) => {
    setShowingFullVideo(false);
    setActiveIndex((index + editCount) % editCount);
  };
  const activeLabel = videoLabel(piece, activeIndex);
  const hasCustomLabel = Boolean(piece.videoLabels?.[activeIndex]);
  const frame = showingFullVideo
    ? { className: "aspect-video max-w-6xl", style: undefined }
    : playerFrame(piece, activeVideo, activeIndex);
  const iconButtonClass =
    "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-foreground/25 bg-card/85 text-foreground transition-colors hover:border-champagne hover:bg-card hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <>
      <div
        className={cn(
          "w-full shrink-0 overflow-hidden rounded-sm border border-border/70 bg-background",
          frame.className,
        )}
        style={frame.style}
      >
        <iframe
          key={showingFullVideo ? `${piece.key}-full` : `${piece.key}-${activeIndex}`}
          src={embedUrl(activeVideo, { autoplay })}
          title={`${piece.title}${showingFullVideo ? " — Full video" : hasMultipleEdits ? ` — ${activeLabel}` : ""}${piece.subtitle ? "" : ` — ${piece.client}`}`}
          className="h-full w-full"
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
        />
      </div>

      {hasMultipleEdits && (
        <div className="mt-4 flex shrink-0 items-center justify-center gap-3 text-foreground">
          <button
            type="button"
            onClick={() => goToEdit(activeIndex - 1)}
            className={iconButtonClass}
            aria-label="Previous video"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Choose a video">
            {piece.videos.map((video, index) => (
              <button
                key={video.id}
                type="button"
                onClick={() => goToEdit(index)}
                aria-pressed={activeIndex === index}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-2 font-sans text-xs font-medium tracking-wide tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  activeIndex === index
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-foreground/25 bg-card/70 text-foreground/90 hover:border-champagne hover:text-champagne",
                )}
              >
                {videoLabel(piece, index)}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => goToEdit(activeIndex + 1)}
            className={iconButtonClass}
            aria-label="Next video"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-5 flex w-full max-w-6xl shrink-0 items-start justify-between gap-6 text-foreground">
        <div>
          <DialogPrimitive.Title className="font-display text-2xl leading-tight tracking-tight text-foreground sm:text-3xl">
            {piece.title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-1 font-sans text-sm text-muted-foreground">
            {pieceSubtitle(piece)}
            {showingFullVideo ? (
              <>
                {" · "}
                <span className="text-champagne">Full video</span>
              </>
            ) : (
              hasMultipleEdits && (
                <>
                  {" · "}
                  <span className="text-champagne tabular-nums">
                    {hasCustomLabel
                      ? `${activeLabel} (${activeIndex + 1} of ${editCount})`
                      : `Edit ${activeIndex + 1} of ${editCount}`}
                  </span>
                </>
              )
            )}
          </DialogPrimitive.Description>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
          {piece.press && (
            <a
              href={piece.press.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-10 items-center gap-2 rounded-full border border-champagne/40 bg-card/85 px-4 font-sans text-xs font-medium tracking-wide text-champagne transition-colors hover:border-champagne hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {piece.press.label}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )}
          {fullVideo ? (
            <button
              type="button"
              onClick={() => setShowingFullVideo((prev) => !prev)}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 font-sans text-xs font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                showingFullVideo
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border-foreground/25 bg-card/85 text-foreground hover:border-champagne hover:bg-card hover:text-champagne",
              )}
            >
              {showingFullVideo ? (
                <>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to short cut
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" strokeWidth={0} />
                  Watch FULL video
                </>
              )}
            </button>
          ) : (
            piece.fullVideoUrl && (
              <a
                href={piece.fullVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-10 items-center gap-2 rounded-full border border-foreground/25 bg-card/85 px-4 font-sans text-xs font-medium tracking-wide text-foreground transition-colors hover:border-champagne hover:bg-card hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Watch FULL video
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )
          )}
          <DialogPrimitive.Close className={iconButtonClass}>
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </div>
      </div>
    </>
  );
}

export function VideoPlayerDialog({ piece, onClose }: Props) {
  return (
    <DialogPrimitive.Root open={piece !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto p-4 focus:outline-none sm:p-10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          {piece && <PlayerContent key={piece.key} piece={piece} />}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
