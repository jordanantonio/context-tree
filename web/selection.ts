import { files, type TreeNode, type FileNode } from "../src/tree.js";
export type Selection = Set<string>;
export function state(items: FileNode[], selected: Selection) {
  const included = items.filter((file) => selected.has(file.path));
  return {
    all: included.length > 0 && included.length === items.length,
    partial: included.length > 0 && included.length < items.length,
    tokens: included.reduce((sum, f) => sum + f.tokens, 0),
  };
}
export function toggle(node: TreeNode, selected: Selection) {
  const next = new Set(selected);
  const items = files(node);
  const remove = state(items, selected).all;
  for (const f of items)
    if (remove) next.delete(f.path);
    else next.add(f.path);
  return next;
}
export interface SelectionProps {
  selected: Selection;
  onToggle: (node: TreeNode) => void;
}
