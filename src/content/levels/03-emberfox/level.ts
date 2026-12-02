import { defineLevel } from "../../define-level";

export default defineLevel({
  id: "emberfox",
  name: "Emberfox",
  epithet: "Kit of the Last Hearth",
  chapter: "whisperwood",
  element: "ember",
  difficulty: 2,
  intro: "Warm ashes glow where no fire was lit.",
  lore: "Emberfoxes carry a coal in the tip of their tails that never goes out. Travellers who share their supper with one will never again wake to a cold camp.",
  // 10×10
  art: [
    ".O......O.",
    "OO......OO",
    "OIO....OIO",
    "OIIOFFOIIO",
    "OOOOOOOOOO",
    "OO.OOOO.OO",
    "WOOOOOOOOW",
    ".WWOOOOWW.",
    "..WWWWWW..",
    "....NN....",
  ],
  palette: {
    ".": "paper",
    O: "tone",
    I: "paper",
    F: "red",
    W: "paper",
    N: "ink",
  },
  illustration: () => import("./illustration"),
});
