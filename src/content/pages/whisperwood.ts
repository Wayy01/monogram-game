import { defineMangaPage, PAGE_PALETTE } from "./define-page";

/** Chapter finale: The Lantern Walk. Panel art is checked by `npm run levels:check`. */
export default defineMangaPage({
  id: "lantern-walk",
  chapter: "whisperwood",
  title: "The Lantern Walk",
  intro: "Five familiars are awake, and Whisperwood wants to celebrate.",
  tiers: [
    [
      {
        caption: "The night the first familiars woke, nobody in Whisperwood slept.",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          "...............ll...",
          "........k.......ll..",
          "........k.......ll..",
          ".......kkk......ll..",
          "...k...kkk.....ll...",
          "...k..kkkkk..lll.k..",
          "..kkk..kkk..k....k..",
          "..kkk.kkkkk.k...kkk.",
          ".kkkkkkkkkkkkk..kkk.",
          "kkkkkkkkkkkkkkkkkkkk",
        ],
      },
    ],
    [
      {
        speech: "Psst… you awake?",
        difficulty: 2,
        palette: PAGE_PALETTE,
        art: [
          "..........",
          "..kpkkpk..",
          ".kkkkkpkk.",
          "kkkkkkkkkk",
          ".kkkkkkkk.",
          "...pppp...",
          "..kpkkpk..",
          "...pppp...",
          "...pppp...",
          ".tttttttt.",
        ],
      },
      {
        sfx: "POP!",
        difficulty: 3,
        palette: PAGE_PALETTE,
        art: [
          "....kk....",
          "....kk....",
          "..hhhhhh..",
          "hhhhhhhhhh",
          ".htttttth.",
          "..tptttt..",
          ".ttpttttt.",
          "..tttttt..",
          "..tttttt..",
          "...tttt...",
        ],
      },
    ],
    [
      {
        caption: "So they lit every lantern and walked home together.",
        difficulty: 4,
        palette: PAGE_PALETTE,
        art: [
          "kk................kk",
          "...kkkkkkkkkkkkkkk..",
          "...k......k.....k...",
          "..kkk....kkk...kkk..",
          ".ppppp..rrrrr.ppppp.",
          ".ppppp..rrrrr.ppppp.",
          ".kkkkk..kkkkk.kkkkk.",
          ".ppppp..rrrrr.ppppp.",
          "..kkk....kkk...kkk..",
          "...k.....k.k....k...",
        ],
      },
    ],
  ],
});
