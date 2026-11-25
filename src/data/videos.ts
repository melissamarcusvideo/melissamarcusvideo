import type { PortfolioEntry } from "@/lib/portfolio";
import basquiat from "@/assets/covers/basquiat.jpg.asset.json";
import pollock from "@/assets/covers/pollock.jpg.asset.json";
import tagheuer from "@/assets/covers/tagheuer.jpg.asset.json";
import suffs from "@/assets/covers/suffs.jpg.asset.json";
import shuk from "@/assets/covers/shuk.jpg.asset.json";
import meanGirls from "@/assets/covers/mean-girls.jpg.asset.json";
import patekPhilippe from "@/assets/covers/patek-philippe.jpg.asset.json";
import michaelChow from "@/assets/covers/michael-chow.jpg.asset.json";
import fordHabitat from "@/assets/covers/ford-habitat.jpg.asset.json";
import mscCruises from "@/assets/covers/msc-cruises.jpg.asset.json";
import mscSuperbowl from "@/assets/covers/msc-superbowl.jpg.asset.json";
import mjMusical from "@/assets/covers/mj-musical.jpg.asset.json";

/** Portfolio pieces, shown in this order. */
export const videos: PortfolioEntry[] = [
  {
    title: "Jean-Michel Basquiat's Crowns (Peso Neto)",
    client: "Christie's",
    category: "Arts & Culture",
    url: "https://www.youtube.com/watch?v=39PLYD67v4E",
    cover: basquiat.url,
  },
  {
    title: "Jackson Pollock #7A",
    client: "Christie's",
    category: "Arts & Culture",
    url: "https://vimeo.com/1249540930",
    cover: pollock.url,
  },
  {
    title: "Opening Night",
    client: "Suffs the Musical",
    category: "Theater",
    url: "https://www-ccv.adobe.io/v1/player/ccv/SbzMGeeRaQC/embed?bgcolor=%23191919&api_key=BehancePro2View",
    cover: suffs.url,
  },
  {
    title: "Ford x Habitat for Humanity",
    client: "Ford",
    category: "Brand",
    url: "https://vimeo.com/1249553680",
    cover: fordHabitat.url,
  },
  {
    title: "Tag Heuer x Steve McQueen",
    client: "Tag Heuer",
    category: "Brand",
    url: "https://vimeo.com/1249556206",
    cover: tagheuer.url,
  },
  {
    title: "The Shuk Music Group",
    client: "The Shuk",
    category: "Music",
    url: "https://www.youtube.com/watch?v=yiR_lBsRnfs",
    cover: shuk.url,
  },
  {
    title: "West End Holiday Commercial",
    client: "Mean Girls the Musical",
    category: "Theater",
    url: "https://vimeo.com/1249554701",
    cover: meanGirls.url,
  },
  {
    title: "Vintage Watch Explainer",
    client: "Patek Philippe",
    category: "Brand",
    url: "https://www.youtube.com/watch?v=tWbq7_gQwMc",
    cover: patekPhilippe.url,
  },
  {
    title: "One Breath",
    client: "M aka Michael Chow",
    category: "Arts & Culture",
    url: "https://vimeo.com/1249547988",
    cover: michaelChow.url,
  },
  {
    title: "Let's Holiday Campaign",
    client: "MSC Cruises",
    category: "Commercial",
    url: "https://vimeo.com/1249550731",
    cover: mscCruises.url,
  },
  {
    title: "Superbowl LIX Social Campaign",
    client: "MSC Cruises",
    category: "Social",
    url: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F2376430729381927%2F&show_text=false&autoplay=true",
    additionalUrls: [
      "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1133681988221595%2F&show_text=false&autoplay=true",
      "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F413008405187150%2F&show_text=false&autoplay=true",
    ],
    cover: mscSuperbowl.url,
    vertical: true,
  },
  {
    title: "MJTV Social Promo",
    client: "MJ the Musical",
    category: "Social",
    url: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2FMJtheMusical%2Fvideos%2F539179772062515%2F&show_text=false&autoplay=true",
    cover: mjMusical.url,
    vertical: true,
  },
];
