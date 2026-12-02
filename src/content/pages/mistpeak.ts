import { defineMangaPage, PAGE_PALETTE } from "./define-page";

/** Chapter finale: Above the Clouds. Panel art is checked by `npm run levels:check`. */
export default defineMangaPage({
  id: "above-the-clouds",
  chapter: "mistpeak",
  title: "Above the Clouds",
  intro: "Up where the ink runs thin, someone is waiting for sunrise.",
  tiers: [
    [
      {
        caption: "Mistpeak. The air is thin and the ink runs pale.",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          "....................",
          ".......p............",
          "......ppp...........",
          ".....ttttt.....p....",
          "....ttttttt....p....",
          "..ttttttttttt.ddd...",
          ".ttttttttttttddddd..",
          "ttttttttttttddddddd.",
          "tttttttttttddddddddd",
          "kkkkkkkkkkkkkkkkkkkk",
        ],
      },
    ],
    [
      {
        sfx: "FWUP!",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          ".........k",
          ".......ppk",
          ".....pppkk",
          "...ppppkt.",
          ".pppppktt.",
          "...ppktttt",
          ".....kttt.",
          "k.k..ktt..",
          ".k....kt..",
          "..k...k...",
        ],
      },
      {
        speech: "Last one up is a tadpole!",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          "..........",
          "....k.....",
          ".........k",
          "..prrrp.kk",
          ".kprrrpkkk",
          ".ppppppkkk",
          "..ppppp.kk",
          "...kk....k",
          "..........",
          "lll...llll",
        ],
      },
    ],
    [
      {
        caption: "Above the clouds, the sky was blank paper, waiting for a sun.",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          "....................",
          ".....k...rrr...k....",
          ".......rrrrrrr......",
          "..kk...rrrrrrr...kk.",
          "......rrrrrrrrr.....",
          "......rrprrrrrr.....",
          "...pppppppppppppp...",
          ".ppppppppppppppppppp",
          ".ppppppppppppppppppp",
          "tttttttttttttttttttt",
        ],
      },
    ],
  ],
});
