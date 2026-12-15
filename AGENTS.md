## Project rules
- Portfolio videos live in `src/data/videos.ts` and pass through `buildPortfolio` (`src/lib/portfolio.ts`), which drops unplayable entries and preserves order (no piece cap).
- Cover images live in `public/images/` with lowercase filenames and are referenced as `/images/<filename>.<ext>`.
- Supported players are parsed in `src/lib/video.ts` (YouTube, Vimeo, plus Adobe/Facebook embeds that require a cover) — extend that parser rather than special-casing in components.
