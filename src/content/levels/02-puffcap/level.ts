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
  tale: [
    "Long ago the fairy rings danced every night, and the steps were written nowhere but in the feet of the dancers. Then the dancers grew old, their feet grew forgetful, and one by one the rings fell quiet.",
    "Puffcap is the last one who remembers. Every spring it stands in the middle of its ring and hums the old tune, very softly, in case anyone wants to learn. Mostly beetles do. The beetles are surprisingly good.",
    "If you ever find yourself in a circle of mushrooms with a strange urge to hop on one foot, don't fight it. Puffcap is teaching you the first step. The second step involves a sneeze, and you will laugh until the stars come out.",
  ],
  // 8×8
  art: [
    "..RRRR..",
    ".RRRRwR.",
    "RwRRRRRR",
    "RRRRRRRR",
    "..BBBB..",
    ".BEBBEB.",
    "..BBBB..",
    ".B....B.",
  ],
  palette: {
    ".": "paper",
    B: "paper",
    E: "ink",
    R: "red",
    w: "paper",
  },
  illustration: () => import("./illustration"),
});
