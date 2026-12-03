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
  tale: [
    "Puddlehop guards the spring at the top of the cliff, which is a very serious job for someone whose power sloshes. One bow is all it takes. Bow to a kappa and it must bow back, the water spills out of its dish, and then it has to sit very still in the spring for an hour feeling silly.",
    "So Puddlehop prepares. Its pockets are always full of cucumbers. When a polite traveller starts to bend at the waist, Puddlehop throws a cucumber, fast and friendly, to the far side of the path. Most people go and fetch it. By the time they come back, they have forgotten all about bowing.",
    "It has never told anyone this trick. It assumes the cucumbers seem perfectly normal.",
  ],
  // 15×15
  art: [
    "......www......",
    ".....ww#ww.....",
    "....#######....",
    "...##ttttt##...",
    "..#twwtttwwt#..",
    "...tw#ttt#wt...",
    "...ttttrtttt...",
    "....ttrrrtt....",
    ".....ttttt.....",
    "....ttwwwtt....",
    "...ttwwwwwttt..",
    ".ttttwwwwwtt.t.",
    "....ttwwwtt....",
    "lllllllllllllll",
    ".ll...ll...ll..",
  ],
  palette: {
    ".": "paper",
    "#": "ink",
    l: "tone-light",
    r: "red",
    t: "tone",
    w: "paper",
  },
  illustration: () => import("./illustration"),
});
