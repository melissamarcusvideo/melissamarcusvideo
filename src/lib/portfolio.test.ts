import { describe, expect, it } from "vitest";
import { buildPortfolio, type PortfolioEntry } from "./portfolio";
import { embedUrl, parseVideoUrl } from "./video";
import { videos } from "@/data/videos";

const entry = (i: number): PortfolioEntry => ({
  title: `Piece ${i}`,
  client: "Client",
  category: "Commercial",
  url: `https://vimeo.com/${100000 + i}`,
});

describe("portfolio", () => {
  it("keeps all playable pieces with no cap", () => {
    const pieces = buildPortfolio(Array.from({ length: 30 }, (_, i) => entry(i)));
    expect(pieces).toHaveLength(30);
    expect(pieces.at(-1)?.title).toBe("Piece 29");
  });

  it("skips links it cannot play", () => {
    const pieces = buildPortfolio([{ ...entry(1), url: "https://example.com/video" }, entry(2)]);
    expect(pieces.map((p) => p.title)).toEqual(["Piece 2"]);
  });

  it("shows every imported video", () => {
    expect(buildPortfolio(videos)).toHaveLength(videos.length);
  });

  it("plays the MJTV social promo from Vimeo", () => {
    const piece = buildPortfolio(videos).find((p) => p.title === "MJTV Social Promo");
    expect(piece?.video).toEqual({ provider: "vimeo", id: "1249555125" });
  });

  it("keeps both Ford videos in item 04, original first", () => {
    const piece = buildPortfolio(videos)[3];
    expect(piece?.videos).toEqual([
      { provider: "vimeo", id: "1249553680" },
      { provider: "vimeo", id: "1252594534" },
    ]);
  });

  it("keeps all three Superbowl social edits together", () => {
    const superbowl = buildPortfolio(videos).find((piece) => piece.title === "Superbowl LIX Social Campaign");
    expect(superbowl?.videos).toHaveLength(3);
    expect(superbowl?.videos.map((video) => video.id)).toEqual([
      expect.stringContaining("2376430729381927"),
      expect.stringContaining("1133681988221595"),
      expect.stringContaining("413008405187150"),
    ]);
  });
});

describe("embedUrl", () => {
  it("requests unmuted sound for every portfolio video", () => {
    for (const piece of buildPortfolio(videos)) {
      for (const video of piece.videos) {
        const url = new URL(embedUrl(video));
        const muteParameter = video.provider === "vimeo" ? "muted" : "mute";
        expect(url.searchParams.get(muteParameter), piece.title).toBe("0");
      }
    }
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
