import type { FileNode } from "../tree.js";
import { bundle, type Format } from "./index.js";

export function pack(
  files: FileNode[],
  format: Format,
  count: (text: string) => number,
  budget: number,
) {
  if (budget === Infinity) return bundle(files, format);
  const chosen: FileNode[] = [];
  let remaining = budget;
  for (const file of files) {
    const size = count(bundle([file], format));
    if (size <= remaining) {
      chosen.push(file);
      remaining -= size;
    }
  }
  // BPE merges can change across boundaries. Check the exact emitted string.
  let text = bundle(chosen, format);
  while (chosen.length && count(text) > budget) {
    chosen.pop();
    text = bundle(chosen, format);
  }
  return text;
}
