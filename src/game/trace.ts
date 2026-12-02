/**
 * Turns a blocky cell mask into smooth ink shapes.
 *
 * 1. Marching squares over the cell centres finds the outline of each region,
 *    cutting diagonals so stair-steps become slanted brush lines.
 * 2. Every corner is rounded with a quadratic curve.
 *
 * Coordinates are in cell units (a W×H grid spans 0..W × 0..H), so the result
 * can be dropped straight into an SVG with `viewBox="0 0 W H"`.
 */

type Pt = [number, number];

/**
 * Edge midpoints of a marching square whose top-left centre is (x, y):
 * T = top, R = right, B = bottom, L = left. Coordinates are doubled so they
 * stay integers (keys are exact).
 */
function edges(x: number, y: number): Record<"T" | "R" | "B" | "L", Pt> {
  // centre of cell (x, y) is (x + 0.5, y + 0.5) → doubled (2x + 1, 2y + 1)
  return {
    T: [2 * x + 2, 2 * y + 1],
    R: [2 * x + 3, 2 * y + 2],
    B: [2 * x + 2, 2 * y + 3],
    L: [2 * x + 1, 2 * y + 2],
  };
}

// Segments per case (a=TL b=TR c=BR d=BL → a*8+b*4+c*2+d). Saddles join the filled diagonal.
const CASES: Record<number, ["T" | "R" | "B" | "L", "T" | "R" | "B" | "L"][]> = {
  1: [["L", "B"]],
  2: [["B", "R"]],
  3: [["L", "R"]],
  4: [["T", "R"]],
  5: [["T", "L"], ["R", "B"]],
  6: [["T", "B"]],
  7: [["T", "L"]],
  8: [["T", "L"]],
  9: [["T", "B"]],
  10: [["T", "R"], ["L", "B"]],
  11: [["T", "R"]],
  12: [["L", "R"]],
  13: [["R", "B"]],
  14: [["L", "B"]],
};

/** Closed outline loops of the filled region (doubled integer coordinates). */
export function contourLoops(mask: readonly (readonly boolean[])[]): Pt[][] {
  const h = mask.length;
  const w = mask[0]?.length ?? 0;
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < w && y < h && mask[y]![x] ? 1 : 0);
  const key = (p: Pt) => p[0] * 100003 + p[1];
  const adj = new Map<number, Pt[]>();
  const pts = new Map<number, Pt>();
  const link = (p: Pt, q: Pt) => {
    for (const [a, b] of [[p, q], [q, p]] as const) {
      const k = key(a);
      pts.set(k, a);
      const list = adj.get(k);
      if (list) list.push(b);
      else adj.set(k, [b]);
    }
  };

  for (let y = -1; y < h; y++) {
    for (let x = -1; x < w; x++) {
      const id = at(x, y) * 8 + at(x + 1, y) * 4 + at(x + 1, y + 1) * 2 + at(x, y + 1);
      const segs = CASES[id];
      if (!segs) continue;
      const e = edges(x, y);
      for (const [p, q] of segs) link(e[p], e[q]);
    }
  }

  const loops: Pt[][] = [];
  const used = new Set<string>();
  const edgeKey = (a: Pt, b: Pt) => `${key(a)}>${key(b)}`;
  for (const [k, start] of pts) {
    for (const next of adj.get(k) ?? []) {
      if (used.has(edgeKey(start, next))) continue;
      const loop: Pt[] = [start];
      let prev = start;
      let cur = next;
      used.add(edgeKey(prev, cur));
      used.add(edgeKey(cur, prev));
      let guard = 0;
      while (key(cur) !== key(start) && guard++ < 100000) {
        loop.push(cur);
        const options = adj.get(key(cur)) ?? [];
        const nxt = options.find((o) => !used.has(edgeKey(cur, o))) ?? options.find((o) => key(o) !== key(prev));
        if (!nxt) break;
        used.add(edgeKey(cur, nxt));
        used.add(edgeKey(nxt, cur));
        prev = cur;
        cur = nxt;
      }
      if (loop.length >= 3) loops.push(loop);
    }
  }
  return loops;
}

/** Drops points that sit on a straight line between their neighbours. */
function simplify(loop: Pt[]): Pt[] {
  const out: Pt[] = [];
  const n = loop.length;
  for (let i = 0; i < n; i++) {
    const a = loop[(i - 1 + n) % n]!;
    const b = loop[i]!;
    const c = loop[(i + 1) % n]!;
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (cross !== 0) out.push(b);
  }
  return out.length >= 3 ? out : loop;
}

const f = (n: number) => (Math.round(n * 1000) / 1000).toString();

/**
 * SVG path data for the smooth outline of `mask` (cell units, use with
 * `fill-rule="evenodd"`). `radius` is the corner rounding in cells.
 */
export function smoothPath(mask: readonly (readonly boolean[])[], radius = 0.42): string {
  let d = "";
  for (const raw of contourLoops(mask)) {
    const loop = simplify(raw).map(([x, y]) => [x / 2, y / 2] as Pt);
    const n = loop.length;
    const seg = (i: number) => {
      const a = loop[i]!;
      const b = loop[(i + 1) % n]!;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { a, b, len, dx: (b[0] - a[0]) / len, dy: (b[1] - a[1]) / len };
    };
    const corners = loop.map((p, i) => {
      const inc = seg((i - 1 + n) % n);
      const out = seg(i);
      const r = Math.min(radius, inc.len / 2, out.len / 2);
      return {
        p,
        from: [p[0] - inc.dx * r, p[1] - inc.dy * r] as Pt,
        to: [p[0] + out.dx * r, p[1] + out.dy * r] as Pt,
      };
    });
    const first = corners[0]!;
    d += `M${f(first.to[0])} ${f(first.to[1])}`;
    for (let i = 1; i <= n; i++) {
      const c = corners[i % n]!;
      d += `L${f(c.from[0])} ${f(c.from[1])}Q${f(c.p[0])} ${f(c.p[1])} ${f(c.to[0])} ${f(c.to[1])}`;
    }
    d += "Z";
  }
  return d;
}

/** Mask of cells whose art character is in `keys`. */
export function maskOf(art: readonly string[], keys: (ch: string) => boolean): boolean[][] {
  return art.map((row) => [...row].map(keys));
}
