import { expect, it } from "vitest";
import { fixture, count } from "./fixtures.js";
import { scan } from "../src/scanner/index.js";
import { files } from "../src/tree.js";

it("uses the root as denominator at every depth", () => {
  const root = scan(
    fixture({ "deep/x/a": "aaa", "deep/y": "bb", b: "12345", c: "" }),
    { count },
  );
  expect(root).toMatchObject({
    tokens: 10,
    fileCount: 4,
    lines: 3,
    bytes: 10,
    percentOfTotal: 100,
  });
  expect(root.children.map((c) => c.tokens)).toEqual([5, 5, 0]);
  expect(files(root).find((f) => f.name === "a")?.percentOfTotal).toBe(30);
});
it("returns finite shares for empty repositories", () => {
  expect(
    scan(fixture({ empty: "" }), { count }).children[0].percentOfTotal,
  ).toBe(0);
});
