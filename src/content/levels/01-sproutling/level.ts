import { defineLevel } from "../../define-level";

export default defineLevel({
  id: "sproutling",
  name: "Sproutling",
  epithet: "Seed of the First Dawn",
  chapter: "whisperwood",
  element: "verdant",
  difficulty: 1,
  intro: "Something small is snoring beneath the moss…",
  lore: "Sproutlings fall asleep inside acorns and wake only when someone finishes a pattern near them. They are terrible at keeping secrets and excellent at finding lost things.",
  tale: [
    "The first thing Sproutling ever found was a button. The second was a key, the third was a grandmother's spectacles, and the fourth was the grandmother herself, who had gone looking for her spectacles and got turned around in the ferns.",
    "Word spread. Soon the whole wood brought its lost things to the acorn under the moss: a left mitten, a half-forgotten lullaby, the way home. Sproutling found every one, and told everybody exactly where it had been, which is how the whole wood learned that the owl hides snacks in the hollow birch.",
    "The one thing it has never found is whoever finished the pattern that woke it. So it stirs a little whenever someone nearby solves anything at all. Just in case it's you.",
  ],
  // 5×5 — the tutorial puzzle.
  art: [
    "LLSLL",
    "..S..",
    ".BBB.",
    "BEBEB",
    ".BBB.",
  ],
  palette: {
    ".": "paper",
    B: "paper",
    E: "ink",
    L: "tone-light",
    S: "ink",
  },
  illustration: () => import("./illustration"),
});
