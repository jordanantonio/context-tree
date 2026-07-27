import { expect, it } from "vitest";
import { state, toggle } from "../web/selection.js";
import { scan } from "../src/scanner/index.js";
import { files } from "../src/tree.js";
import { fixture, count } from "./fixtures.js";
it("moves from partial to full then empty for a subtree", () => {
  const root = scan(fixture({ "src/a": "aaa", "src/b": "bb", other: "x" }), {
    count,
  });
  const selected = new Set(["src/a", "other"]);
  const folder = root.children[0];
  expect(state(files(folder), selected)).toEqual({
    all: false,
    partial: true,
    tokens: 3,
  });
  const full = toggle(folder, selected);
  expect(state(files(root), full).tokens).toBe(6);
  expect(toggle(folder, full)).toEqual(new Set(["other"]));
  expect(selected.size).toBe(2);
});
