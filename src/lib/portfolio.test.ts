import { describe, expect, it } from "vitest";
import { buildPortfolio, MAX_PIECES, type PortfolioEntry } from "./portfolio";
import { parseVideoUrl } from "./video";
import { videos } from "@/data/videos";

const entry = (i: number): PortfolioEntry => ({
  title: `Piece ${i}`,
  client: "Client",
  category: "Commercial",
  url: `https://vimeo.com/${100000 + i}`,
});

describe("portfolio", () => {
  it("never shows more than 15 pieces", () => {
    const pieces = buildPortfolio(Array.from({ length: 30 }, (_, i) => entry(i)));
    expect(MAX_PIECES).toBe(15);
    expect(pieces).toHaveLength(15);
    expect(pieces.at(-1)?.title).toBe("Piece 14");
  });

  it("skips links it cannot play", () => {
    const pieces = buildPortfolio([{ ...entry(1), url: "https://example.com/video" }, entry(2)]);
    expect(pieces.map((p) => p.title)).toEqual(["Piece 2"]);
  });

  it("shows every imported video", () => {
    expect(buildPortfolio(videos)).toHaveLength(videos.length);
  });
});

describe("parseVideoUrl", () => {
  it("reads YouTube links", () => {
    expect(parseVideoUrl("https://youtu.be/R6MlUcmOul8")).toEqual({ provider: "youtube", id: "R6MlUcmOul8" });
    expect(parseVideoUrl("https://www.youtube.com/embed/yiR_lBsRnfs?si=x")?.id).toBe("yiR_lBsRnfs");
  });
  it("reads Vimeo links", () => {
    expect(parseVideoUrl("https://player.vimeo.com/video/1249540930?autopause=0")).toEqual({
      provider: "vimeo",
      id: "1249540930",
    });
  });
  it("accepts Adobe and Facebook players", () => {
    expect(parseVideoUrl("https://www-ccv.adobe.io/v1/player/ccv/abc/embed")?.provider).toBe("embed");
    expect(parseVideoUrl("https://www.facebook.com/plugins/video.php?href=x")?.provider).toBe("embed");
  });
});
