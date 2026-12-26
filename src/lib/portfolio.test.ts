import { describe, expect, it } from "vitest";
import { buildPortfolio, filterPortfolio, pieceMeta, pieceSubtitle, PORTFOLIO_FILTERS, videoLabel, type PortfolioEntry } from "./portfolio";
import { embedUrl, isVerticalVideo, parseVideoUrl } from "./video";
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

  it("serves every portfolio cover from a lowercase public image path", () => {
    for (const piece of buildPortfolio(videos)) {
      expect(piece.coverSrc, piece.title).toMatch(/^\/images\/[a-z0-9-]+\.jpg$/);
    }
  });

  it("renders item 04 Ford Philanthropy without a cover border on the dark background", () => {
    const pieces = buildPortfolio(videos);
    expect(pieces[3]?.title).toBe("Ford Philanthropy");
    expect(pieces[3]?.coverFrame).toBeUndefined();
    expect(pieces.filter((piece) => piece.coverFrame)).toEqual([]);
  });

  it("keeps a piece with no video yet as a coming-soon tile", () => {
    const pieces = buildPortfolio([
      {
        title: "Selected Social Media Cuts",
        client: "Social",
        category: "Social",
        subtitle: "Coming soon",
        cover: "https://example.com/cover.jpg",
      },
    ]);
    expect(pieces).toHaveLength(1);
    expect(pieces[0]?.videos).toEqual([]);
    expect(pieces[0]?.video).toBeNull();
    expect(pieces[0] && pieceSubtitle(pieces[0])).toBe("Coming soon");
  });

  it("shows all eleven vertical reels in the Social gallery", () => {
    const social = filterPortfolio(buildPortfolio(videos), "Social");
    expect(social.map((piece) => piece.title)).toEqual([
      "Mean Girls Musical",
      "Vintage Watch Explainer",
      "MSC Cruises X Drew Barrymore & Orlando Bloom",
      "Empire State Building",
      "Rare Books",
      "Jackson Pollock #7A",
      "Giacometti",
      "Ford Philanthropy",
      "Empire State Building Holiday",
      "Summit One Vanderbilt",
      "MJ the Musical",
    ]);
    expect(social[0]?.video?.id).toBe("1252586400");
    expect(social[1]?.video?.id).toBe("1253942056");
    expect(social[2]?.videos.map((v) => v.id)).toEqual([
      "1256571086",
      "1256571087",
      "1256571088",
      "1256571085",
    ]);
    expect(social[2] && pieceSubtitle(social[2])).toBe("Let's Holiday Superbowl LIX Game Day Content");
    expect(social[2]?.coverSrc).toBe("/images/social-msc-drew-orlando.jpg");
    expect(social[2]?.vertical).toBe(true);
    expect(social[3]?.video?.id).toBe("1256550192");
    expect(social[3] && pieceSubtitle(social[3])).toBe("Paid Social");
    expect(social[3]?.coverSrc).toBe("/images/social-empire-state-paid.jpg");
    expect(social[3]?.vertical).toBe(true);
    expect(social[3]?.ratio).toBe("4/5");
    expect(social[4]?.video?.id).toBe("1256523312");
    expect(social[4] && pieceSubtitle(social[4])).toBe("Paid Social | Sotheby's");
    expect(social[4]?.coverSrc).toBe("/images/social-rare-books.jpg");
    expect(social[4]?.vertical).toBe(true);
    expect(social[5]?.video?.id).toBe("1256529768");
    expect(social[5] && pieceSubtitle(social[5])).toBe("Christie's Art Auctions");
    expect(social[5]?.coverSrc).toBe("/images/social-pollock.jpg");
    expect(social[5]?.vertical).toBe(true);
    expect(social[6]?.video?.id).toBe("1255628683");
    expect(social[6] && pieceSubtitle(social[6])).toBe("Explainer Video | Sotheby's");
    expect(social[6]?.coverSrc).toBe("/images/giacometti.jpg");
    expect(social[6]?.vertical).toBe(true);
    expect(social[7]?.videos.map((v) => v.id)).toEqual(["1249553680", "1253953242"]);
    expect(social[7]?.coverSrc).toBe("/images/social-ford.jpg");
    expect(social.slice(8, 10).map((piece) => piece.video?.id)).toEqual([
      "1254094904",
      "1254038300",
    ]);
    expect(social[10]?.videos.map((v) => v.id)).toEqual(["1249555125", "1252750221"]);
    expect(social[10]?.coverSrc).toBe("/images/social-mj-keyart.jpg");
  });

  it("falls back to Edit N labels when a multi-video piece has no custom labels", () => {
    const ford = buildPortfolio(videos).find((piece) => piece.title === "Ford Philanthropy");
    expect(ford && videoLabel(ford, 0)).toBe("Edit 1");
    expect(ford && videoLabel(ford, 1)).toBe("Edit 2");
  });

  it("uses custom edit labels when configured", () => {
    const meanGirls = buildPortfolio(videos).find((piece) => piece.title === "Mean Girls the Musical");
    expect(meanGirls?.videos.map((_, i) => videoLabel(meanGirls, i))).toEqual([
      "West End Opening",
      "Holiday CTV Ad",
      "Tina Fey",
    ]);
  });

  it("shows Suffs the Musical first, MJ the Musical sixth and Basquiat eleventh", () => {
    const titles = buildPortfolio(videos).map((piece) => piece.title);
    expect(titles[0]).toBe("Suffs the Musical");
    expect(titles[5]).toBe("MJ the Musical");
    expect(titles[10]).toBe("Jean-Michel Basquiat's Crowns (Peso Neto)");
  });

  it("plays the MJ the Musical social promo from Vimeo", () => {
    const piece = buildPortfolio(videos).find((p) => p.title === "MJ the Musical");
    expect(piece?.video).toEqual({ provider: "vimeo", id: "1249555125" });
  });

  it("shows both MJ edits with their own player shapes", () => {
    const piece = buildPortfolio(videos).find((p) => p.title === "MJ the Musical");
    expect(piece?.videos.map((video) => video.id)).toEqual(["1249555125", "1252750221"]);
    expect(piece?.videoRatios).toEqual(["4/5", "9/16"]);
  });

  it("shows Sotheby's under the Basquiat piece", () => {
    const basquiat = buildPortfolio(videos).find(
      (piece) => piece.title === "Jean-Michel Basquiat's Crowns (Peso Neto)",
    );
    expect(basquiat && pieceSubtitle(basquiat)).toBe("Sotheby's");
    expect(basquiat?.client).toBe("Sotheby's");
  });

  it("shows custom subtitles when set and client · category otherwise", () => {
    const pieces = buildPortfolio(videos);
    const mj = pieces.find((p) => p.title === "MJ the Musical");
    const ford = pieces.find((p) => p.title === "Ford Philanthropy");
    const pollock = pieces.find((p) => p.title === "Jackson Pollock #7A");
    expect(mj && pieceSubtitle(mj)).toBe("Selected Social Media Cuts");
    expect(ford && pieceSubtitle(ford)).toBe("Selected Social Cuts");
    expect(pollock && pieceSubtitle(pollock)).toBe("Christie's · Art Auctions");
  });

  it("formats editable duration and role metadata across all featured films", () => {
    const featured = filterPortfolio(buildPortfolio(videos), "Featured");
    expect(featured).toHaveLength(8);
    for (const piece of featured) {
      expect(piece.duration, piece.title).toBeTruthy();
      expect(piece.role, piece.title).toBeTruthy();
      expect(pieceMeta(piece)).toBe(`${piece.duration} · ${piece.role}`);
    }
    expect(pieceMeta({ title: "No meta", client: "A", category: "B" })).toBeNull();
  });

  it("keeps all three Ford videos in item 04, original first", () => {
    const piece = buildPortfolio(videos)[3];
    expect(piece?.videos).toEqual([
      { provider: "vimeo", id: "1249553680" },
      { provider: "vimeo", id: "1252594534" },
      { provider: "vimeo", id: "1253953242" },
    ]);
  });

  it("shows MSC Cruises as a single campaign film without the Facebook reels", () => {
    const msc = buildPortfolio(videos).filter((piece) => piece.title === "MSC Cruises");
    expect(msc).toHaveLength(1);
    expect(msc[0]?.client).toBe("Let's Holiday Superbowl LIX Social Campaign");
    expect(msc[0]?.videos).toEqual([{ provider: "vimeo", id: "1249550731" }]);
  });

  it("plays the MSC campaign film wide and Facebook reel embeds tall", () => {
    const film = buildPortfolio(videos).find((piece) => piece.title === "MSC Cruises")?.video;
    expect(film ? isVerticalVideo(film) : null).toBe(false);
    expect(isVerticalVideo({ provider: "embed", id: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F123" })).toBe(true);
  });

  it("filters portfolio pieces cleanly for Featured, Social, Theater, Art, Brands, and Commercials", () => {
    expect(PORTFOLIO_FILTERS).toEqual(["Featured", "Social", "Theater", "Art", "Brands", "Commercials"]);
    const pieces = buildPortfolio(videos);
    const featured = filterPortfolio(pieces, "Featured");
    const featuredTitles = featured.map((piece) => piece.title);
    expect(featuredTitles).toEqual([
      "Tag Heuer x Steve McQueen",
      "Suffs the Musical",
      "Ford Building Together x Feeding America",
      "Jackson Pollock #7A",
      "MSC Cruises",
      "Death Becomes Her Musical",
      "MJ the Musical",
      "The Shuk Music Group",
    ]);
    expect(filterPortfolio(pieces, "Theater").map((piece) => piece.title)).toEqual([
      "Mean Girls the Musical",
      "MJ the Musical",
      "Redwood Musical",
      "Dear Evan Hansen",
      "Death Becomes Her Musical",
      "A Soldier's Play",
      "Suffs the Musical",
    ]);
    const soldiersPlay = pieces.find((piece) => piece.title === "A Soldier's Play");
    expect(soldiersPlay?.video).toEqual({ provider: "vimeo", id: "1255846553" });
    expect(soldiersPlay && pieceSubtitle(soldiersPlay)).toBe("First Look Teaser");
    expect(soldiersPlay?.press?.label).toBe("Featured on The Hollywood Reporter");
    expect(soldiersPlay?.press?.url).toBe(
      "https://www.hollywoodreporter.com/video/first-look-a-soldiers-play-broadway-1262538/",
    );
    const dbh = pieces.find((piece) => piece.title === "Death Becomes Her Musical");
    expect(dbh?.press?.label).toBe("Featured in Playbill");
    expect(dbh?.press?.url).toBe(
      "https://playbill.com/article/death-becomes-her-musical-releases-teaser-trailers",
    );
    const redwood = pieces.find((piece) => piece.title === "Redwood Musical");
    expect(redwood?.fullVideoUrl).toBe("https://www.youtube.com/watch?v=13K-FFabE24");
    const deh = pieces.find((piece) => piece.title === "Dear Evan Hansen");
    expect(deh?.videos).toEqual([
      { provider: "vimeo", id: "429704945" },
      { provider: "youtube", id: "KsRi-Aj9fQs" },
    ]);
    expect(deh?.videos.map((_, i) => videoLabel(deh, i))).toEqual([
      "Becoming Evan Hansen",
      "Music Video",
    ]);
    expect(deh?.press?.label).toBe("Featured on Playbill");
    expect(deh?.press?.url).toBe(
      "https://playbill.com/article/get-your-first-look-at-jordan-fisher-in-broadways-dear-evan-hansen",
    );
    const meanGirls = pieces.find((piece) => piece.title === "Mean Girls the Musical");
    expect(meanGirls?.videos.map((video) => video.id)).toEqual([
      "1254039102",
      "1249554701",
      "395541269",
    ]);
    expect(meanGirls?.videos.map((_, i) => videoLabel(meanGirls, i))).toEqual([
      "West End Opening",
      "Holiday CTV Ad",
      "Tina Fey",
    ]);
    expect(meanGirls && pieceSubtitle(meanGirls)).toBe("Social Promotional Content");
    expect(filterPortfolio(pieces, "Art").map((piece) => piece.title)).toEqual([
      "M aka Michael Chow",
      "Tag Heuer x Steve McQueen",
      "Jean-Michel Basquiat's Crowns (Peso Neto)",
      "Jackson Pollock #7A",
    ]);
    const brands = filterPortfolio(pieces, "Brands");
    expect(brands.map((piece) => piece.title)).toEqual([
      "MSC Cruises",
      "Ford Philanthropy",
      "Macy's Santaland",
      "NoCow",
      "Rubbermaid",
    ]);
    expect(brands[2]?.video).toEqual({ provider: "vimeo", id: "1255854090" });
    expect(brands[2] && pieceSubtitle(brands[2])).toBe("A Digital Journey");
    expect(brands[2]?.press?.label).toBe("TimeOut Press Release");
    expect(brands[2]?.press?.url).toBe(
      "https://www.timeout.com/new-york-kids/news/macys-santaland-is-making-some-changes-for-its-2020-celebration-102220",
    );
    expect(brands[3]?.videos).toEqual([
      { provider: "vimeo", id: "740472077", hash: "7b3d332eb0" },
      { provider: "vimeo", id: "1255707653" },
    ]);
    expect(brands[3] && pieceSubtitle(brands[3])).toBe("Amazon Product Video");
    expect(brands[4]?.video).toEqual({ provider: "vimeo", id: "640387478" });
    expect(brands[4] && pieceSubtitle(brands[4])).toBe("Amazon Product Video");
    const commercials = filterPortfolio(pieces, "Commercials");
    expect(commercials.map((piece) => piece.title)).toEqual([
      "Ford Building Together x Feeding America",
      "Mean Girls the Musical",
      "Summit One Vanderbilt",
      "Empire State Building",
      "ENT & Allergy Associates",
      "Djembe the Show",
    ]);
    expect(commercials[0]?.videos).toEqual([{ provider: "vimeo", id: "1255604449" }]);
    expect(commercials[0] && pieceSubtitle(commercials[0])).toBe("Thanksgiving Day CTA Commercial");
    expect(commercials[1]?.videos).toEqual([{ provider: "vimeo", id: "1249554701" }]);
    expect(commercials[1] && pieceSubtitle(commercials[1])).toBe("West End | Holiday CTV Ad");
    expect(commercials[2]?.videos).toEqual([{ provider: "vimeo", id: "1254038301" }]);
    expect(commercials[2] && pieceSubtitle(commercials[2])).toBe("Streaming Ad");
    expect(commercials[3]?.videos).toEqual([{ provider: "vimeo", id: "1255631259" }]);
    expect(commercials[3] && pieceSubtitle(commercials[3])).toBe("Holiday Commercial");
    expect(commercials[4]?.videos).toEqual([{ provider: "vimeo", id: "1255697567" }]);
    expect(commercials[4] && pieceSubtitle(commercials[4])).toBe("Commercial");
    expect(commercials[5]?.videos).toEqual([{ provider: "vimeo", id: "322807293" }]);
    expect(commercials[5] && pieceSubtitle(commercials[5])).toBe("Streaming Ad");
    const theaterMeanGirls = filterPortfolio(pieces, "Theater").find(
      (piece) => piece.title === "Mean Girls the Musical",
    );
    expect(theaterMeanGirls?.videos.map((video) => video.id)).toEqual([
      "1254039102",
      "1249554701",
      "395541269",
    ]);
    expect(filterPortfolio(pieces, "Social").map((piece) => piece.title)).toEqual([
      "Mean Girls Musical",
      "Vintage Watch Explainer",
      "MSC Cruises X Drew Barrymore & Orlando Bloom",
      "Empire State Building",
      "Rare Books",
      "Jackson Pollock #7A",
      "Giacometti",
      "Ford Philanthropy",
      "Empire State Building Holiday",
      "Summit One Vanderbilt",
      "MJ the Musical",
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

  it("can disable autoplay for mobile while keeping sound unmuted", () => {
    const vimeo = new URL(embedUrl({ provider: "vimeo", id: "1255606139" }, { autoplay: false }));
    expect(vimeo.searchParams.get("autoplay")).toBe("0");
    expect(vimeo.searchParams.get("muted")).toBe("0");
    const yt = new URL(embedUrl({ provider: "youtube", id: "KsRi-Aj9fQs" }, { autoplay: false }));
    expect(yt.searchParams.get("autoplay")).toBe("0");
    expect(yt.searchParams.get("mute")).toBe("0");
    const fb = new URL(
      embedUrl(
        {
          provider: "embed",
          id: "https://www.facebook.com/plugins/video.php?href=x&autoplay=true",
        },
        { autoplay: false },
      ),
    );
    expect(fb.searchParams.get("autoplay")).toBe("false");
    expect(fb.searchParams.get("mute")).toBe("0");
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
    const unlisted = parseVideoUrl("https://vimeo.com/740472077/7b3d332eb0?share=copy");
    expect(unlisted).toEqual({
      provider: "vimeo",
      id: "740472077",
      hash: "7b3d332eb0",
    });
    expect(unlisted && embedUrl(unlisted)).toContain("player.vimeo.com/video/740472077?h=7b3d332eb0&");
  });
  it("accepts Adobe and Facebook players", () => {
    expect(parseVideoUrl("https://www-ccv.adobe.io/v1/player/ccv/abc/embed")?.provider).toBe("embed");
    expect(parseVideoUrl("https://www.facebook.com/plugins/video.php?href=x")?.provider).toBe("embed");
  });
});
