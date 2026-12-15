import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { embedUrl, isVerticalVideo, type ParsedVideo } from "@/lib/video";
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

function PlayerContent({ piece }: { piece: PortfolioPiece }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeVideo = piece.videos[activeIndex] ?? piece.video;
  const editCount = piece.videos.length;
  const hasMultipleEdits = editCount > 1;

  useEffect(() => {
    if (!hasMultipleEdits) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) => (current - 1 + editCount) % editCount);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((current) => (current + 1) % editCount);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editCount, hasMultipleEdits]);

  if (!activeVideo) return null;
  const goToEdit = (index: number) => setActiveIndex((index + editCount) % editCount);
  const activeLabel = videoLabel(piece, activeIndex);
  const hasCustomLabel = Boolean(piece.videoLabels?.[activeIndex]);
  const frame = playerFrame(piece, activeVideo, activeIndex);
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
          key={`${piece.key}-${activeIndex}`}
          src={embedUrl(activeVideo)}
          title={`${piece.title}${hasMultipleEdits ? ` — ${activeLabel}` : ""}${piece.subtitle ? "" : ` — ${piece.client}`}`}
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
            {hasMultipleEdits && (
              <>
                {" · "}
                <span className="text-champagne tabular-nums">
                  {hasCustomLabel
                    ? `${activeLabel} (${activeIndex + 1} of ${editCount})`
                    : `Edit ${activeIndex + 1} of ${editCount}`}
                </span>
              </>
            )}
          </DialogPrimitive.Description>
        </div>
        <DialogPrimitive.Close className={iconButtonClass}>
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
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
