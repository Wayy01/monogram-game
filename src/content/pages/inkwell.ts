import { defineMangaPage, PAGE_PALETTE } from "./define-page";

/** Chapter finale: Where Every Picture Began. Panel art is checked by `npm run levels:check`. */
export default defineMangaPage({
  id: "first-picture",
  chapter: "inkwell",
  title: "Where Every Picture Began",
  intro: "At the bottom of the inkwell, the first brush is still wet.",
  tiers: [
    [
      {
        caption: "At the bottom of everything, a brush was still writing.",
        difficulty: 5,
        palette: PAGE_PALETTE,
        art: [
          ".................hh.",
          "...............hhhh.",
          ".............hhhh...",
          "......k....hhhh.....",
          "......kkkkhhh.......",
          "......kkkhh.........",
          "......kk............",
          "....k.k.............",
          ".kk.k...............",
          "kkk.................",
        ],
      },
    ],
    [
      {
        sfx: "BLINK",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          ".kkkkkkk..",
          ".k......k.",
          "..........",
          "...pkkp...",
          ".pppkkkpp.",
          "pppkkkkppp",
          ".ppkkkkpp.",
          "...pkkp...",
          "..........",
          "..........",
        ],
      },
      {
        speech: "Draw us again?",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          "...kkkk...",
          "...kkkk...",
          "....kk....",
          "...dddd...",
          ".dddddddd.",
          ".dpdddddd.",
          "ddpddddddd",
          ".dddddddd.",
          ".dddddddd.",
          ".kkkkkkkk.",
        ],
      },
    ],
    [
      {
        caption: "Every familiar, every picture: one book. Yours.",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          ".........rr.........",
          ".........r..........",
          ".........kk.........",
          "..pppppppkkppppppp..",
          ".pptttttpkkptttttpp.",
          ".ppppppppkkpppppppp.",
          ".pptttttpkkptttttpp.",
          ".ppppppppkkpppppppp.",
          ".ppppppppkkpppppppp.",
          ".kkkkkkkkkkkkkkkkkk.",
        ],
      },
    ],
  ],
});
