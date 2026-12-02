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
  tale: [
    "There was once a hearth at the edge of the wood where every traveller was welcome. When the house fell to moss and the family moved away, the last coal in the grate refused to go out. It glowed alone for a hundred winters, until a small fox curled up beside it and the coal climbed into her tail.",
    "Emberfox has been looking for that family ever since. She doesn't know their names, only that they always set out an extra bowl. So she visits campfires and sniffs the suppers, and wherever someone shares without being asked, she leaves a little warmth behind in the ashes.",
    "Travellers say a camp an Emberfox has visited never wakes cold. Travellers also say she steals sausages. Both are true.",
  ],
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
