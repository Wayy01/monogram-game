import { defineLevel } from "../../define-level";

export default defineLevel({
  id: "moonmoth",
  name: "Moonmoth",
  epithet: "Lantern of the Silver Hour",
  chapter: "whisperwood",
  element: "lunar",
  difficulty: 2,
  intro: "Pale dust drifts down, though the moon is hidden.",
  lore: "A Moonmoth's wings hold a sliver of every moon it has seen. On the darkest nights it lands on sleeping children and leaves behind dreams that smell of rain.",
  // 12×12
  art: [
    "..A......A..",
    "..AA....AA..",
    "....A..A....",
    "WWW..HH..WWW",
    "WWWW.BB.WWWW",
    "WMMWWBBWWMMW",
    "WMMWWBBWWMMW",
    ".WWWWBBWWWW.",
    "...W.BB.W...",
    "..WWWBBWWW..",
    ".WMWW..WWMW.",
    ".WW......WW.",
  ],
  palette: {
    ".": "paper",
    A: "ink",
    H: "paper",
    B: "paper",
    W: "tone",
    M: "paper",
  },
  illustration: () => import("./illustration"),
});
