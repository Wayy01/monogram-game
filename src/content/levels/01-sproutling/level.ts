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
  // 5×5 — the tutorial puzzle.
  art: [
    ".L.L.",
    "..S..",
    ".BBB.",
    "BEBEB",
    ".BBB.",
  ],
  palette: {
    ".": "paper",
    L: "tone-light",
    S: "ink",
    B: "paper",
    E: "ink",
  },
  illustration: () => import("./illustration"),
});
