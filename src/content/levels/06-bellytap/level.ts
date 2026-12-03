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
  tale: [
    "The pass over Mistpeak is only safe when the mist is down, and the mist only comes down when someone drums for it. For three hundred years that someone has been Bellytap, who sits on the highest boulder and beats a slow rhythm on its belly until the clouds settle like a blanket over the cliffs.",
    "The trouble is that Bellytap is ticklish, and an easy audience. A traveller once told it a joke halfway through a crossing. It laughed so hard it lost the beat, the mist rolled away, and forty pilgrims found themselves standing in the sky with nothing underfoot.",
    "Nobody fell. Bellytap found the rhythm again just in time, and the path came back. The pilgrims still tell the story, Bellytap still blushes, and every traveller since has been politely asked to save their jokes for the other side.",
  ],
  // 15×15
  art: [
    "..#t...rr..t#..",
    "..tt.tttrt.tt..",
    "...ttttttttt...",
    "..tt##ttt##tt..",
    "..t##wttt#w#t..",
    "..tt##twt##tt..",
    "...tttw#wttt...",
    "....ttwwwtt....",
    "....ttttttt...#",
    "...tttwwwttt..t",
    "...##wwwww##.#t",
    "...ttwwwwwtttt.",
    "....ttwwwtt....",
    "....##ttt##....",
    "hhhhhhhhhhhhhhh",
  ],
  palette: {
    ".": "paper",
    "#": "ink",
    h: "hatch",
    r: "red",
    t: "tone",
    w: "paper",
  },
  illustration: () => import("./illustration"),
});
