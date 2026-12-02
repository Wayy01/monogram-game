/**
 * "Did you know?" fun facts and solving tips, shown now and then on a
 * puzzle's intro card. Keep them short, true, and kind.
 */
export const FACTS: readonly string[] = [
  "Nonograms were invented twice in 1987, in Japan: by Non Ishida, a graphics editor, and separately by the puzzle author Tetsuya Nishio.",
  "The name 'nonogram' comes from Non Ishida plus 'diagram'. They're also called paint by numbers, griddlers and hanjie.",
  "Solving nonograms in general is NP-complete: nobody knows a fast method that works for every possible grid.",
  "Every puzzle in Glimmergrid can be solved by logic alone, one line at a time. You never have to guess.",
  "Tip: if a clue is more than half its line, its middle cells are filled no matter where the run starts.",
  "Tip: add up a line's clues plus one gap between each. If that equals the line's length, the line is fully decided.",
  "Tip: crosses are as useful as fills. Every blank you prove narrows down where the runs can go.",
  "Tip: a clue of 0 means an empty line. Glimmergrid crosses those for you before you start.",
  "Tip: work the edges. A filled cell against the border has to be the start of a run.",
  "Manga artists used to shade with screentone: printed dot sheets cut out with a knife and pressed onto the page.",
  "Manga is read right to left, top to bottom: the opposite of most comics in English.",
  "In manga, silence has a sound effect: 'shiin'.",
  "'Doki doki' is the manga sound of a pounding heart.",
  "A hanko is a personal stamp used in Japan instead of a signature, usually pressed in red cinnabar paste.",
  "The ensō, a circle painted in a single brush stroke, is a symbol of Zen. It's the circle around Glimmergrid's logo.",
  "In ink painting, empty paper is part of the picture. The Japanese word for that space is yohaku.",
  "Washi paper is made from the inner bark of shrubs like kōzo, and can last for centuries.",
  "The oldest known book of paper folding, Senbazuru Orikata, was printed in 1797. It's all about connected cranes.",
  "A torii gate marks where the everyday world ends and a sacred space begins.",
  "On Tanabata, people write wishes on strips of paper and tie them to bamboo branches.",
  "The Rorschach test uses ten symmetric inkblots: five in black and grey, five with colour.",
  "As a schoolboy, Hermann Rorschach was nicknamed 'Klecks', German for inkblot.",
  "A famous koi named Hanako was said to have lived for over two hundred years.",
  "Ink sticks for calligraphy are ground on an inkstone with a few drops of water, a little fresh ink for every session.",
];

/**
 * Picks a fact for a puzzle on a given day, or null. Deterministic, so the
 * server and browser agree: about two intros in five get one.
 */
export function factFor(puzzleId: string, dayKey: string): string | null {
  let h = 2166136261;
  for (const ch of `${puzzleId}|${dayKey}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h >>>= 0;
  if (h % 5 >= 2) return null;
  return FACTS[Math.floor(h / 5) % FACTS.length]!;
}
