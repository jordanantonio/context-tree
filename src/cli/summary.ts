import pc from "picocolors";
import { usage, windows } from "../models/windows.js";
import { files, type Directory } from "../tree.js";
import { number, safe } from "./tree.js";

export function summary(root: Directory, top = 10) {
  const rows: string[] = [];
  if (top && root.fileCount) {
    rows.push(pc.bold("Largest files   ·   tokens    share    path"));
    files(root)
      .sort((a, b) => b.tokens - a.tokens)
      .slice(0, top)
      .forEach((f, i) => {
        rows.push(
          String(i + 1).padStart(3) +
            number(f.tokens).padStart(22) +
            f.percentOfTotal.toFixed(1).padStart(8) +
            "%   " +
            safe(f.path),
        );
      });
  }
  rows.push("\n" + pc.bold("Context window    fill     est. input USD"));
  for (const target of windows) {
    const { fill, cost, remaining } = usage(root.tokens, target);
    rows.push(
      target.name.padEnd(14) +
        fill.toFixed(1).padStart(7) +
        "%      $" +
        cost.toFixed(4) +
        "   " +
        (remaining >= 0
          ? pc.green("fits")
          : pc.red(number(-remaining) + " over")),
    );
  }
  return rows.join("\n");
}
