import { defineLevel } from "../../define-level";

export default defineLevel({
  id: "bellytap",
  name: "Bellytap",
  epithet: "Drummer of the Pass",
  chapter: "mistpeak",
  element: "earth",
  difficulty: 3,
  intro: "A hollow thump-thump echoes between the peaks.",
  lore: "Bellytaps drum on their round bellies to call the mist down from the summits. Hum along and the mountain path appears under your feet. Laugh, and the tanuki loses the beat entirely.",
  // 15×15
  art: [
    "...t...r...t...",
    "..ttt.rrrrttt..",
    ".tt#ttttrtt#tt.",
    "..ttttttttttt..",
    "..tt##ttt##tt..",
    "..t#.##t##.#t..",
    "..tt##www##tt..",
    "..tttww#wwttt..",
    "...tttwwwttt...",
    "....ttt.ttt....",
    ".###..www..###.",
    ".###twwwwwt###.",
    ".tt.wwwwwww.tt.",
    "..tt.wwwww.tt..",
    "...###...###...",
  ],
  palette: {
    ".": "paper",
    "#": "ink",
    r: "red",
    t: "tone",
    w: "paper",
  },
  illustration: () => import("./illustration"),
});
