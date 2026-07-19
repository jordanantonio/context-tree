import pc from "picocolors";
import type { TreeNode } from "../tree.js";
export const number = (n: number) => n.toLocaleString("en-US");
export const safe = (text: string) =>
  text.replace(/[\x00-\x1f\x7f-\x9f]/g, "�");
export function renderTree(root: TreeNode, depth = Infinity) {
  const rows: string[] = [];
  function render(
    node: TreeNode,
    level: number,
    prefix: string,
    connector: string,
  ) {
    const width = Math.round(node.percentOfTotal * 0.16);
    const bar = pc.cyan("█".repeat(width)) + pc.dim("·".repeat(16 - width));
    const label =
      node.type === "directory"
        ? pc.bold(pc.blue(safe(node.name) + "/"))
        : safe(node.name);
    rows.push(
      [
        number(node.tokens).padStart(10),
        bar,
        node.percentOfTotal.toFixed(1).padStart(5) + "%",
        pc.dim(prefix + connector) + label,
      ].join("  "),
    );
    if (node.type === "directory" && level < depth) {
      const indent = level
        ? prefix + (connector === "└─ " ? "   " : "│  ")
        : "";
      node.children.forEach((child, i) =>
        render(
          child,
          level + 1,
          indent,
          i === node.children.length - 1 ? "└─ " : "├─ ",
        ),
      );
    }
  }
  render(root, 0, "", "");
  return rows.join("\n");
}
