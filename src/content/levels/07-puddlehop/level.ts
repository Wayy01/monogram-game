import { defineLevel } from "../../define-level";

export default defineLevel({
  id: "puddlehop",
  name: "Puddlehop",
  epithet: "Keeper of the Cliff Spring",
  chapter: "mistpeak",
  element: "tide",
  difficulty: 3,
  intro: "Somewhere, a dish of water refuses to spill.",
  lore: "A kappa is only as strong as the water in the dish on its head. Bow to a Puddlehop and it will politely bow back, spilling its power, so it carries cucumbers to bribe you out of bowing.",
  // 15×15
  art: [
    "...............",
    ".....wwwww.....",
    "...#.wwwww.#...",
    "...###...###...",
    "...###ttt###...",
    "...ttttttttt...",
    "..twwwwtwwwwt..",
    "..tww#wtw#wwt..",
    "..ttttttttttt..",
    "...ttrrrrrtt...",
    ".....trrrt.....",
    ".....ttttt.....",
    ".###twwwwwt###.",
    "..#.twwwwwt.#..",
    ".....twwwt.....",
  ],
  palette: {
    ".": "paper",
    "#": "ink",
    r: "red",
    t: "tone",
    w: "paper",
  },
  illustration: () => import("./illustration"),
});
