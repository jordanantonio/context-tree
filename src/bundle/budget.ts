import type { FileNode } from "../tree.js";
import { bundle, type Format } from "./index.js";

export function pack(
  files: FileNode[],
  format: Format,
  count: (text: string) => number,
  budget: number,
) {
  if (budget === Infinity) return bundle(files, format);
  if (budget === 0) return "";
  const chosen: FileNode[] = [];
  const envelope = format === "xml" ? count("<context>\n</context>\n") : 0;
  let remaining = budget;
  for (const file of files) {
    // Charge the XML envelope only once. Resolve close calls against the whole prompt.
    const size =
      count(bundle([file], format)) -
      (chosen.length && format === "xml" ? envelope : 0);
    if (size <= remaining) {
      chosen.push(file);
      remaining -= size;
    } else if (chosen.length && size <= remaining + chosen.length * 2) {
      const exact = count(bundle([...chosen, file], format));
      if (exact <= budget) {
        chosen.push(file);
        remaining = budget - exact;
      }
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
