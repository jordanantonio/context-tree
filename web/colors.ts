import { files, type TreeNode } from "../src/tree.js";

const palette = new Map(
  Object.entries({
    TypeScript: "#82aaff",
    JavaScript: "#f5d375",
    Markdown: "#be9bf5",
    Python: "#64d9b9",
    CSS: "#ff9b93",
    JSON: "#a2d78b",
    HTML: "#f3ab78",
    Rust: "#fa936a",
    Go: "#72d3ec",
    YAML: "#eb94bc",
    Shell: "#8ad8ba",
    Text: "#c6d3dc",
  }),
);
export const number = (n: number) => n.toLocaleString("en-US");
export function shade(node: TreeNode, density: boolean) {
  if (density) {
    const ratio = node.tokens / Math.max(1, node.bytes);
    const index = ratio < 0.2 ? 0 : ratio < 0.3 ? 1 : ratio < 0.4 ? 2 : 3;
    return {
      label: ["< 0.2", "0.2–0.3", "0.3–0.4", "≥ 0.4"][index],
      color: ["#80dfca", "#8eb9fb", "#c4a6fa", "#ffa18b"][index],
    };
  }
  const scores = new Map<string, number>();
  for (const f of files(node))
    scores.set(f.language, (scores.get(f.language) ?? 0) + f.tokens);
  const label = [...scores].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Other";
  return { label, color: palette.get(label) ?? "#a6bac9" };
}
