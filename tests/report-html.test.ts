import { expect, it } from "vitest";
import { render } from "../src/report/render.js";
import { scan } from "../src/scanner/index.js";
import { fixture, count } from "./fixtures.js";

it("round trips arbitrary source without terminating the JSON script", () => {
  const text = "</script><script>alert(1)</script> $& $$ $' $\u0060";
  const root = scan(fixture({ "example.html": text }), {
    count,
    content: true,
  });
  const data = render(root, "fast", "__CONTEXT_TREE_DATA__");
  expect(data).not.toContain("<");
  expect(JSON.parse(data).tree.children[0].content).toBe(text);
});
