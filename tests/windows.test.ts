import { expect, it } from "vitest";
import { usage, windows } from "../src/models/windows.js";
it("reports overflow without clipping the percentage", () => {
  expect(usage(300000, windows[0])).toEqual({
    fill: 150,
    remaining: -100000,
    cost: 0.9,
  });
  expect(usage(200000, windows[0]).remaining).toBe(0);
});
