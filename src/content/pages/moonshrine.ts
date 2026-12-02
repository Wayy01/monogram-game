import { defineMangaPage, PAGE_PALETTE } from "./define-page";

/** Chapter finale: The Lanterns That Never Go Out. Panel art is checked by `npm run levels:check`. */
export default defineMangaPage({
  id: "never-out",
  chapter: "moonshrine",
  title: "The Lanterns That Never Go Out",
  intro: "Once a year, the shrine keeps a night just for its familiars.",
  tiers: [
    [
      {
        caption: "Once a year, the Moonlit Shrine stays open past midnight.",
        difficulty: 4,
        palette: PAGE_PALETTE,
        art: [
          "rr.................r",
          ".rrrrrrrrkkrrrrrrrr.",
          "....rr...kk...rr....",
          "...rrrrrrkkrrrrrr...",
          "....rr........rr....",
          "....rr........rr....",
          "....rr..tttt..rr....",
          "....rr..tttt..rr....",
          "....rr..tttt..rr....",
          "...kkkk......kkkk...",
        ],
      },
    ],
    [
      {
        speech: "Come in, come in! Shoes off!",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          "..........",
          "..kp...k..",
          ".kkppppkk.",
          ".kkppppkk.",
          ".pppppppp.",
          "ppkppppkpp",
          "pppppppppp",
          ".ppprrppp.",
          "..pppppp..",
          "...pppp...",
        ],
      },
      {
        sfx: "PLIP PLOP",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          "..........",
          "..tttttt..",
          ".tttttttt.",
          "tttttttttt",
          "kkkkkkkkkk",
          "....k.....",
          "....k.....",
          ".k..k.....",
          "...kk..k..",
          "...k......",
        ],
      },
    ],
    [
      {
        caption: "And the moon came down to listen.",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          ".......llllll.......",
          "..k..llllkllkll.....",
          ".....llllkllkll..k..",
          "....llllkkkklllll...",
          "....llllkkpkllll....",
          "....lllkkkkkllll....",
          "....lkkkkkkklllll...",
          ".....lkkkkkkllll....",
          "......llkkkkll...k..",
          "........llll........",
        ],
      },
    ],
  ],
});
