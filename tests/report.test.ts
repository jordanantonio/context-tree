import { expect, it } from "vitest";
import { scan } from "../src/scanner/index.js";
import { renderTree } from "../src/cli/tree.js";
import { summary } from "../src/cli/summary.js";
import { csv } from "../src/cli/csv.js";
import { fixture, count } from "./fixtures.js";

it("quotes delimiters and embedded double quotes", () => {
  const tree = scan(fixture({ 'a,"b".ts': "abc" }), { count });
  expect(csv(tree)).toContain('"a,""b"".ts",TypeScript,3,3,1,100.0000');
});
it("limits display depth without changing the ranking", () => {
  const tree = scan(fixture({ "src/deep.ts": "abc", "other.ts": "x" }), {
    count,
  });
  expect(renderTree(tree, 1)).not.toContain("deep.ts");
  expect(summary(tree, 1)).toContain("src/deep.ts");
  expect(summary(tree, 1)).not.toContain("other.ts");
});
