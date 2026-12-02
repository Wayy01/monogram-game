import { describe, expect, it } from "vitest";

import { contourLoops, smoothPath } from "../trace";
import { uniquify } from "../uniquify";

describe("trace", () => {
  it("outlines a single cell as one loop", () => {
    expect(contourLoops([[true]])).toHaveLength(1);
  });
  it("finds holes as separate loops", () => {
    const ring = [
      [true, true, true],
      [true, false, true],
      [true, true, true],
    ];
    expect(contourLoops(ring)).toHaveLength(2);
  });
  it("produces closed SVG path data", () => {
    const d = smoothPath([[true, true], [true, false]]);
    expect(d.startsWith("M")).toBe(true);
    expect(d.trim().endsWith("Z")).toBe(true);
  });
});

describe("uniquify", () => {
  it("fixes an ambiguous diagonal", () => {
    const res = uniquify(["#.", ".#"]);
    expect(res.solved).toBe(true);
  });
});
