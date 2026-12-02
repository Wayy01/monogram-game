"use client";

/**
 * Tiny synthesised sound kit built on the Web Audio API — no audio files.
 * Every sound is a few oscillators with envelopes, tuned to a pentatonic
 * scale so rapid sequences (dragging across a row) sound musical.
 */

import { useSettings } from "./settings";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let reverb: ConvolverNode | null = null;

const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function audio(): { ctx: AudioContext; out: GainNode; wet: AudioNode } | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    reverb = ctx.createConvolver();
    reverb.buffer = impulse(ctx, 1.8, 2.6);
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.28;
    reverb.connect(wetGain).connect(master);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return { ctx, out: master!, wet: reverb! };
}

function impulse(c: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

interface ToneOpts {
  freq: number;
  type?: OscillatorType;
  start?: number;
  dur?: number;
  vol?: number;
  attack?: number;
  glideTo?: number;
  wet?: boolean;
}

function tone({ freq, type = "sine", start = 0, dur = 0.18, vol = 0.2, attack = 0.005, glideTo, wet = true }: ToneOpts) {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + start;
  const osc = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(a.out);
  if (wet) g.connect(a.wet);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(start: number, dur: number, vol: number, freq: number) {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + start;
  const len = Math.floor(a.ctx.sampleRate * dur);
  const buf = a.ctx.createBuffer(1, len, a.ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.ctx.createBufferSource();
  src.buffer = buf;
  const filter = a.ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 1.2;
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(a.out);
  src.start(t);
}

let strokeStep = 0;
let lastStrokeAt = 0;

export const sfx = {
  /** Rising pentatonic plinks while dragging a fill stroke. */
  fill() {
    const now = performance.now();
    strokeStep = now - lastStrokeAt < 260 ? Math.min(strokeStep + 1, PENTA.length - 1) : 0;
    lastStrokeAt = now;
    const m = 72 + PENTA[strokeStep]!;
    tone({ freq: midiToHz(m), type: "triangle", dur: 0.16, vol: 0.13 });
    tone({ freq: midiToHz(m + 12), type: "sine", dur: 0.1, vol: 0.04 });
  },
  cross() {
    noise(0, 0.05, 0.08, 2600);
    tone({ freq: 520, type: "sine", dur: 0.05, vol: 0.03, wet: false });
  },
  erase() {
    tone({ freq: 380, glideTo: 240, type: "sine", dur: 0.08, vol: 0.06, wet: false });
  },
  mistake() {
    tone({ freq: 196, glideTo: 110, type: "sawtooth", dur: 0.32, vol: 0.08 });
    tone({ freq: 207, glideTo: 116, type: "square", dur: 0.28, vol: 0.04 });
    noise(0, 0.12, 0.08, 400);
  },
  /**
   * Finished lines are musical: each row and column has its own note on a
   * pentatonic scale (rows low, columns high), so a solve plays a little song.
   */
  line(lines: readonly { axis: "row" | "col"; index: number }[] = []) {
    if (!lines.length) {
      [79, 84, 88].forEach((m, i) => tone({ freq: midiToHz(m), type: "sine", start: i * 0.05, dur: 0.5, vol: 0.08 }));
      return;
    }
    lines.slice(0, 4).forEach((l, i) => {
      const m = (l.axis === "row" ? 72 : 79) + PENTA[l.index % 7]!;
      tone({ freq: midiToHz(m), type: "triangle", start: i * 0.08, dur: 0.7, vol: 0.1 });
      tone({ freq: midiToHz(m + 12), type: "sine", start: i * 0.08 + 0.02, dur: 0.5, vol: 0.035 });
    });
  },
  hint() {
    [84, 88, 91, 96, 100].forEach((m, i) => tone({ freq: midiToHz(m), type: "sine", start: i * 0.045, dur: 0.6, vol: 0.06 }));
  },
  /** The fanfare; `tune` (MIDI notes from `puzzleTune`) makes every puzzle's ending its own. */
  win(tune?: readonly number[]) {
    const melody = tune?.length ? tune : [72, 76, 79, 84, 79, 84, 88, 91];
    melody.forEach((m, i) => tone({ freq: midiToHz(m), type: "triangle", start: i * 0.09, dur: 0.55, vol: 0.12 }));
    [60, 67, 72, 76].forEach((m) => tone({ freq: midiToHz(m), type: "sine", start: 0.72, dur: 2.2, vol: 0.07, attack: 0.08 }));
    [96, 100, 103, 108].forEach((m, i) => tone({ freq: midiToHz(m), type: "sine", start: 0.9 + i * 0.07, dur: 0.9, vol: 0.03 }));
  },
  lose() {
    [67, 63, 60, 55].forEach((m, i) => tone({ freq: midiToHz(m), type: "triangle", start: i * 0.16, dur: 0.6, vol: 0.1 }));
  },
  tap() {
    tone({ freq: 880, type: "sine", dur: 0.06, vol: 0.05, wet: false });
  },
  star(i: number) {
    tone({ freq: midiToHz(84 + PENTA[i * 2]!), type: "triangle", dur: 0.5, vol: 0.1 });
    tone({ freq: midiToHz(96 + PENTA[i * 2]!), type: "sine", dur: 0.4, vol: 0.04, start: 0.02 });
  },
  whoosh() {
    noise(0, 0.35, 0.05, 900);
  },
  /** A familiar's little voice: a couple of quick glides around its own pitch. */
  chirp(pitch: number, mood: "happy" | "sad" | "hello" = "happy") {
    const shape = mood === "sad" ? [0, -3, -5] : mood === "hello" ? [0, 4] : [0, 4, 7];
    shape.forEach((step, i) => {
      const f = midiToHz(pitch + 12 + step);
      tone({ freq: f, glideTo: f * (mood === "sad" ? 0.92 : 1.12), type: "sine", start: i * 0.075, dur: 0.11, vol: 0.09, attack: 0.01 });
      tone({ freq: f * 2, type: "sine", start: i * 0.075, dur: 0.07, vol: 0.02, wet: false });
    });
  },
  /** A soft rumbling purr for a well-petted familiar. */
  purr() {
    for (let i = 0; i < 12; i++) noise(i * 0.055, 0.05, 0.05 * Math.sin((i / 11) * Math.PI) + 0.01, 160);
  },
  /** Paper rustle (letters). */
  rustle() {
    noise(0, 0.12, 0.05, 3200);
    noise(0.1, 0.16, 0.04, 2400);
  },
  /** A sticker peeled and pressed down. */
  sticker() {
    noise(0, 0.06, 0.06, 1800);
    [88, 93].forEach((m, i) => tone({ freq: midiToHz(m), type: "triangle", start: 0.06 + i * 0.07, dur: 0.3, vol: 0.08 }));
  },
};

/**
 * A short melody that belongs to one picture: eight rows, sampled evenly,
 * each played as the note its number of inked cells lands on.
 */
export function puzzleTune(solution: readonly (readonly boolean[])[]): number[] {
  const rows = solution.length;
  return Array.from({ length: 8 }, (_, i) => {
    const filled = solution[Math.floor((i * rows) / 8)]?.filter(Boolean).length ?? 0;
    return 72 + PENTA[filled % 8]!;
  });
}

export type SfxName = keyof typeof sfx;

/** Plays a sound if the player has sound enabled. */
export function play<N extends SfxName>(name: N, ...args: Parameters<(typeof sfx)[N]>) {
  if (!useSettings.getState().sound) return;
  try {
    (sfx[name] as (...a: unknown[]) => void)(...args);
  } catch {
    /* audio is best-effort */
  }
}

/* ── Ambient music: a slow generative lullaby ─────────────────────── */

let musicTimer: ReturnType<typeof setTimeout> | null = null;

export function startMusic() {
  if (musicTimer || !audio()) return;
  const chords = [
    [57, 64, 69, 72],
    [53, 60, 65, 69],
    [48, 55, 60, 64],
    [55, 62, 67, 71],
  ];
  let bar = 0;
  const playBar = () => {
    const chord = chords[bar % chords.length]!;
    chord.forEach((m, i) => tone({ freq: midiToHz(m), type: "sine", start: i * 0.02, dur: 4.2, vol: 0.022, attack: 0.9 }));
    for (let i = 0; i < 4; i++) {
      if (Math.random() < 0.55) {
        const m = 72 + PENTA[Math.floor(Math.random() * 7)]!;
        tone({ freq: midiToHz(m), type: "triangle", start: 0.5 + i * 0.9 + Math.random() * 0.2, dur: 1.4, vol: 0.018, attack: 0.02 });
      }
    }
    bar++;
    musicTimer = setTimeout(playBar, 3800);
  };
  playBar();
}

export function stopMusic() {
  if (musicTimer) clearTimeout(musicTimer);
  musicTimer = null;
}
