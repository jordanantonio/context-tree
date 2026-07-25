import { it, expect } from "vitest";
import { squarify } from "../web/layout.js";
it.each([
  [320, 700],
  [800, 400],
  [1, 1],
])("fits %i × %i", (w, h) => {
  const nodes = Array.from({ length: 45 }, (_, tokens) => ({ tokens }));
  const boxes = squarify(nodes, w, h);
  expect(boxes).toHaveLength(44);
  for (const [i, a] of boxes.entries()) {
    expect(a.x + a.w).toBeLessThanOrEqual(w + 1e-7);
    expect(a.y + a.h).toBeLessThanOrEqual(h + 1e-7);
    expect(a.w * a.h).toBeCloseTo((w * h * a.node.tokens) / 990, 6);
    for (const b of boxes.slice(i + 1)) {
      const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      expect(Math.min(dx, dy)).toBeLessThan(1e-7);
    }
  }
});
it("ignores zero weights and empty canvases", () => {
  expect(squarify([{ tokens: 0 }], 100, 100)).toEqual([]);
  expect(squarify([{ tokens: 1 }], 0, 100)).toEqual([]);
});
