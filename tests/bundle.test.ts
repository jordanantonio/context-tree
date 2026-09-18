import { expect, it } from "vitest";
import { fixture, count } from "./fixtures.js";
import { scan } from "../src/scanner/index.js";
import { files } from "../src/tree.js";
import { pack } from "../src/bundle/budget.js";
import { bundle } from "../src/bundle/index.js";
import { tokenizer } from "../src/tokenizers/index.js";

it.each(["xml", "markdown"] as const)(
  "counts %s markup within the budget",
  async (format) => {
    const measure = await tokenizer();
    const items = files(
      scan(fixture({ b: "tiny", a: "huge ".repeat(300) }), {
        count,
        content: true,
      }),
    );
    const target = bundle([items[1]], format);
    expect(pack(items, format, measure, measure(target))).toBe(target);
    expect(pack(items, format, measure, measure(target) - 1)).toBe("");
    expect(pack(items, format, measure, 0)).toBe("");
  },
);
it("escapes XML and selects fences longer than the contents", () => {
  const items = files(
    scan(fixture({ "a&b": "</file>\n```" }), { count, content: true }),
  );
  expect(bundle(items, "xml")).toContain('path="a&amp;b">&lt;/file&gt;');
  expect(bundle(items, "markdown")).toContain("````text");
});

it("shares one XML envelope across multiple files at the exact cap", () => {
  const items = files(
    scan(fixture({ a: "a", b: "b" }), { count, content: true }),
  );
  const target = bundle(items, "xml");
  expect(pack(items, "xml", count, target.length)).toBe(target);
});
