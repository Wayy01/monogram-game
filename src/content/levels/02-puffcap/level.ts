import { defineLevel } from "../../define-level";

export default defineLevel({
  id: "puffcap",
  name: "Puffcap",
  epithet: "Keeper of the Fairy Ring",
  chapter: "whisperwood",
  element: "bloom",
  difficulty: 1,
  intro: "A circle of mushrooms hums a sleepy tune.",
  lore: "Every fairy ring has one Puffcap who remembers the steps of the old dances. When it sneezes, it releases glittering spores that make everyone nearby giggle for an hour.",
  // 8×8
  art: [
    "..RRRR..",
    ".RR.RRR.",
    "RRRRR.RR",
    "R.RRRRRR",
    ".SSSSSS.",
    ".SESSES.",
    ".SSSSSS.",
    "..S..S..",
  ],
  palette: {
    ".": "paper",
    R: "red",
    S: "paper",
    E: "ink",
  },
  illustration: () => import("./illustration"),
});
