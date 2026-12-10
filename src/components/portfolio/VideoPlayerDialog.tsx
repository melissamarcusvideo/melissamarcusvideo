import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useState } from "react";
import { embedUrl, isVerticalVideo, type ParsedVideo } from "@/lib/video";
import { pieceSubtitle, type PortfolioPiece } from "@/lib/portfolio";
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
  if (!activeVideo) return null;
  const editCount = piece.videos.length;
  const hasMultipleEdits = editCount > 1;
  const goToEdit = (index: number) => setActiveIndex((index + editCount) % editCount);
  const frame = playerFrame(piece, activeVideo, activeIndex);

  return (
    <>
      <div
        className={cn("w-full shrink-0 overflow-hidden rounded-sm bg-foreground", frame.className)}
        style={frame.style}
      >
        <iframe
          key={`${piece.key}-${activeIndex}`}
          src={embedUrl(activeVideo)}
          title={`${piece.title}${hasMultipleEdits ? ` — Edit ${activeIndex + 1}` : ""}${piece.subtitle ? "" : ` — ${piece.client}`}`}
          className="h-full w-full"
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
        />
      </div>

      {hasMultipleEdits && (
        <div className="mt-4 flex shrink-0 items-center justify-center gap-3 text-background">
          <button
            type="button"
            onClick={() => goToEdit(activeIndex - 1)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-background/30 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background"
            aria-label="Previous video"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2" role="group" aria-label="Choose a video">
            {piece.videos.map((video, index) => (
              <button
                key={video.id}
                type="button"
                onClick={() => goToEdit(index)}
                aria-pressed={activeIndex === index}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background",
                  activeIndex === index
                    ? "border-background bg-background text-foreground"
                    : "border-background/30 text-background hover:bg-background/10",
                )}
              >
                Edit {index + 1}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => goToEdit(activeIndex + 1)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-background/30 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background"
            aria-label="Next video"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-5 flex w-full max-w-6xl shrink-0 items-start justify-between gap-6 text-background">
        <div>
          <DialogPrimitive.Title className="font-display text-2xl leading-tight sm:text-3xl">
            {piece.title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-1 text-sm opacity-70">
            {pieceSubtitle(piece)}
            {hasMultipleEdits ? ` · Edit ${activeIndex + 1} of ${editCount}` : ""}
          </DialogPrimitive.Description>
        </div>
        <DialogPrimitive.Close className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-background/30 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background">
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
