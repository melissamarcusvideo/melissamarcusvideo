import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { embedUrl } from "@/lib/video";
import type { PortfolioPiece } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

interface Props {
  piece: PortfolioPiece | null;
  onClose: () => void;
}

export function VideoPlayerDialog({ piece, onClose }: Props) {
  return (
    <DialogPrimitive.Root open={piece !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 focus:outline-none sm:p-10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          {piece && (
            <>
              <div
                className={cn(
                  "w-full overflow-hidden rounded-sm bg-foreground",
                  piece.vertical
                    ? "aspect-[4/5] max-h-[75vh] max-w-[min(100%,60vh)]"
                    : "aspect-video max-w-6xl",
                )}
              >
                <iframe
                  key={piece.key}
                  src={embedUrl(piece.video)}
                  title={`${piece.title} — ${piece.client}`}
                  className="h-full w-full"
                  allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                  allowFullScreen
                />
              </div>
              <div className="mt-5 flex w-full max-w-6xl items-start justify-between gap-6 text-background">
                <div>
                  <DialogPrimitive.Title className="font-display text-2xl leading-tight sm:text-3xl">
                    {piece.title}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-1 text-sm opacity-70">
                    {piece.client} · {piece.category}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-background/30 transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
