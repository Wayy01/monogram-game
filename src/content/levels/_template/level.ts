import { defineLevel } from "../../define-level";

/*
 * TEMPLATE — copied by `npm run levels:new -- <id> "<Name>"`.
 * Every __PLACEHOLDER__ is replaced by the scaffolder; edit the rest.
 */
export default defineLevel({
  id: "__ID__",
  name: "__NAME__",
  epithet: "Title of the Familiar",
  chapter: "whisperwood",
  element: "verdant",
  difficulty: 1,
  intro: "One evocative sentence shown before the puzzle starts…",
  lore: "Two to four sentences of lore revealed in the Grimoire once the familiar awakens.",
  // Each string is a row; "." = blank, any other character = filled cell.
  // Run `npm run levels:check` — the puzzle must be solvable by logic alone
  // (`npm run levels:fix -- <id>` suggests the smallest edits if it is not).
  art: [
    "..AA..",
    ".AAAA.",
    "AABBAA",
    "AABBAA",
    ".AAAA.",
    "..AA..",
  ],
  // Ink tokens keep the manga style: ink · paper · red · tone · tone-light · tone-dense · hatch
  palette: {
    ".": "paper", // background behind the revealed picture
    A: "tone",
    B: "ink",
  },
  illustration: () => import("./illustration"),
});
