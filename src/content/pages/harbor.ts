import { defineMangaPage, PAGE_PALETTE } from "./define-page";

/** Chapter finale: The Paper Boat Parade. Panel art is checked by `npm run levels:check`. */
export default defineMangaPage({
  id: "paper-boats",
  chapter: "harbor",
  title: "The Paper Boat Parade",
  intro: "On the longest night, every boat in the harbor lights a lantern.",
  tiers: [
    [
      {
        caption: "At the edge of the map, the lighthouse still keeps watch.",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          ".....kk.......lll...",
          "....prrp..lllllll...",
          "....pppp..lllllll.k.",
          "......p.......lllk..",
          ".....pp.............",
          "....rrrr............",
          ".....ppp............",
          ".....ppp............",
          "...tttttt...........",
          ".ttttttttttk.kk.kk.k",
        ],
      },
    ],
    [
      {
        sfx: "SPLASH!",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          "..........",
          "..........",
          "...ppt....",
          "...pptt...",
          "..pppttt..",
          "..pppttt..",
          "pppppppppp",
          ".pppppppp.",
          ".kkkkkkkk.",
          "k..k..k..k",
        ],
      },
      {
        speech: "Drop anchor! We're home!",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          "..........",
          "..........",
          "....kk....",
          "..kkkkkk..",
          "....kk....",
          "r...kk...r",
          "kk..kk..kk",
          ".kk.kk.kk.",
          "..kkkkkk..",
          "..........",
        ],
      },
    ],
    [
      {
        caption: "And on the longest night, every paper boat came home.",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          ".......k........l...",
          "...r.......r..lllll.",
          "...k.......k..lllll.",
          "...k.......k..lllll.",
          "...kt......kt.lllll.",
          "...ktt.....ktt.lll..",
          "...kttt....kttt.....",
          "ppppppp.ppppppp.....",
          ".ppppp...ppppp......",
          "k.kkk.kkk.kkk.kkk.kk",
        ],
      },
    ],
  ],
});
