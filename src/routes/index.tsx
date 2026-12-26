import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Check, Copy } from "lucide-react";
import { FeaturedCarousel } from "@/components/portfolio/FeaturedCarousel";
import { VideoCard } from "@/components/portfolio/VideoCard";
import { VideoPlayerDialog } from "@/components/portfolio/VideoPlayerDialog";
import { videos } from "@/data/videos";
import { site } from "@/data/site";
import {
  buildPortfolio,
  filterPortfolio,
  PORTFOLIO_FILTERS,
  type PortfolioFilter,
  type PortfolioPiece,
} from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const pieces = buildPortfolio(videos);

const TITLE = "Melissa Marcus | Video Editor — New York";
const DESCRIPTION =
  "Digital marketing cuts for art auctions, Broadway, brands, and mission-driven work — selected video editing portfolio by Melissa Marcus in New York.";
const OG_IMAGE_ALT = "Melissa Marcus Video — Video Editor, New York City";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${site.url}/` },
      { property: "og:image", content: site.ogImage },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:alt", content: OG_IMAGE_ALT },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: site.ogImage },
      { name: "twitter:image:alt", content: OG_IMAGE_ALT },
    ],
  }),
  component: Index,
});

function Index() {
  const [playing, setPlaying] = useState<PortfolioPiece | null>(null);
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>("Featured");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const visiblePieces = filterPortfolio(pieces, activeFilter);
  const isSocialGallery = activeFilter === "Social";

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(site.email).catch(() => {});
    }
    setCopiedEmail(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
    }, 2200);
  };

  const scrollToWork = () => {
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 w-full max-w-7xl -translate-x-1/2 select-none overflow-hidden"
          aria-hidden="true"
        >
          <video
            src="/videos/hero-loop-v4.mp4"
            poster="/images/hero-poster.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover object-[50%_20%] opacity-[0.28] motion-reduce:hidden"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/10 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/15 to-background" />
        </div>

        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-6 sm:px-10 sm:py-8">
          <a
            href="#top"
            aria-label={`${site.name} Video — Back to top`}
            className="shrink-0 transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <img
              src="/images/logo-navbar.png"
              alt="Melissa Marcus Video"
              width={746}
              height={94}
              className="h-7 w-auto select-none sm:h-9"
            />
          </a>
          <nav className="flex items-center gap-4 text-sm sm:gap-6" aria-label="Main navigation">
            <a href="#work" className="text-muted-foreground transition-colors hover:text-champagne">
              Work
            </a>
            <a href="#contact" className="text-muted-foreground transition-colors hover:text-champagne">
              Contact
            </a>
            <Link to="/resume" className="text-muted-foreground transition-colors hover:text-champagne">
              Resume
            </Link>
          </nav>
        </header>

        <section className="relative z-10 mx-auto max-w-7xl px-6 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-24 lg:pb-28 lg:pt-28">
          <h1 className="max-w-4xl font-display text-5xl leading-[1.04] tracking-tight text-balance animate-rise sm:text-7xl lg:text-8xl">
            Digital marketing cuts that <em className="text-champagne">move culture.</em>
          </h1>
          <p className="mt-6 max-w-2xl text-balance text-base leading-relaxed text-foreground/90 animate-rise [animation-delay:80ms]">
            Senior Video Editor in New York · Art auctions, Broadway, brands, and mission-driven work.
          </p>
          <div className="mt-9 animate-rise [animation-delay:150ms]">
            <button
              type="button"
              onClick={scrollToWork}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:bg-champagne hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              Watch Selected Work
              <ArrowDown className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:translate-y-0.5" />
            </button>
          </div>
        </section>
      </div>

      <main>

        <section id="work" className="mx-auto max-w-7xl scroll-mt-8 px-6 sm:px-10">
          <div className="flex items-baseline justify-between border-t border-border pt-6">
            <h2 className="eyebrow">Selected work</h2>
            <span className="eyebrow tabular-nums">
              {String(visiblePieces.length).padStart(2, "0")} {visiblePieces.length === 1 ? "film" : "films"}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter work by category"
            className="mt-6 flex items-center gap-6 overflow-x-auto whitespace-nowrap border-b border-border/60 sm:gap-7"
          >
            {PORTFOLIO_FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter)}
                  className={cn(
                    "-mb-px cursor-pointer border-b-2 pb-3 text-sm font-medium tracking-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
                    isActive
                      ? "border-champagne text-champagne"
                      : "border-transparent text-muted-foreground hover:text-champagne",
                  )}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          {activeFilter === "Featured" ? (
            <FeaturedCarousel
              pieces={visiblePieces}
              onPlay={(piece) => setPlaying(piece)}
              paused={playing !== null}
            />
          ) : (
            <div
              className={cn(
                "mt-10 grid items-start",
                isSocialGallery
                  ? "grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-3 lg:gap-x-9"
                  : "gap-x-8 gap-y-14 md:grid-cols-2 md:gap-x-10 md:gap-y-20",
              )}
            >
              {visiblePieces.map((piece, i) => (
                <VideoCard
                  key={`${activeFilter}-${piece.key}`}
                  piece={piece}
                  index={i}
                  variant={isSocialGallery ? "reel" : "landscape"}
                  onPlay={() => setPlaying(piece)}
                />
              ))}
            </div>
          )}
        </section>

        <section id="contact" className="mx-auto max-w-7xl scroll-mt-8 px-6 py-28 sm:px-10 sm:py-40">
          <div className="border-t border-border pt-6">
            <h2 className="eyebrow">Contact</h2>
          </div>
          <p className="mt-10 max-w-3xl font-display text-4xl leading-[1.05] tracking-tight sm:text-6xl">
            Have footage that needs a story? <em className="text-champagne">Let's talk.</em>
          </p>
          <a
            href={`mailto:${site.email}`}
            className="group mt-10 inline-flex items-center gap-3 rounded-full bg-primary px-7 py-4 text-sm font-medium text-primary-foreground transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:bg-champagne hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            Get in touch
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${site.email}`}
              className="text-sm text-muted-foreground transition-colors hover:text-champagne"
            >
              {site.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title="Copy email address"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-card/70 text-muted-foreground transition-colors hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-champagne" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            {copiedEmail && (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1 rounded-full border border-champagne/40 bg-champagne/10 px-2.5 py-0.5 font-sans text-[11px] font-medium tracking-wide text-champagne animate-in fade-in duration-200"
              >
                Copied!
              </span>
            )}
          </div>
          <div className="mt-8 flex gap-6 text-sm">
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground underline-offset-4 transition-colors hover:text-champagne hover:underline">
              Instagram @mayarifilms
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground underline-offset-4 transition-colors hover:text-champagne hover:underline">
              LinkedIn
            </a>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl items-center justify-between border-t border-border px-6 py-8 text-xs text-muted-foreground sm:px-10">
        <span className="flex items-center gap-4">
          <img
            src="/images/logo-crest.png"
            alt=""
            aria-hidden="true"
            width={568}
            height={589}
            className="h-6 w-auto select-none opacity-85"
          />
          <span>© {site.name} 2027</span>
          <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-champagne">Instagram</a>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-champagne">LinkedIn</a>
        </span>
        <a href="#top" className="transition-colors hover:text-champagne">
          Back to top ↑
        </a>
      </footer>

      <VideoPlayerDialog piece={playing} onClose={() => setPlaying(null)} />

      {copiedEmail && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full border border-champagne/45 bg-card/95 px-4 py-2.5 text-xs font-medium text-foreground shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <Check className="h-3.5 w-3.5 text-champagne" />
          <span>Copied</span>
          <span className="text-champagne">{site.email}</span>
        </div>
      )}
    </div>
  );
}
