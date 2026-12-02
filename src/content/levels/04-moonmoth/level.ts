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
  tale: [
    "Moonmoth was born on a night with no moon at all, and it has been collecting them ever since. Every moon it flies under leaves a sliver on its wings: a fat harvest moon, a thin shy one, a blue one that only happened once.",
    "On the darkest nights, when the sky has nothing to give, Moonmoth spends its collection. It drifts over sleeping houses and lets a little moonlight fall on anyone having a bad dream. The dream doesn't stop, exactly. It just turns out to have been raining the whole time, the gentle kind, and there was a dry porch to sit on after all.",
    "Its wings are getting pale. It doesn't mind. There is always another moon tomorrow, or the night after.",
  ],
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
