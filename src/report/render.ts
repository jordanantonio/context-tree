import { readFileSync } from "node:fs";
import type { Directory } from "../tree.js";

export function render(
  tree: Directory,
  model: string,
  template = readFileSync(
    new URL("../web/index.html", import.meta.url),
    "utf8",
  ),
) {
  const data = JSON.stringify({ tree, model }).replaceAll("<", "\\u003c");
  return template.replace("__CONTEXT_TREE_DATA__", () => data);
}
