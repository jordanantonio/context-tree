import { execFileSync } from "node:child_process";
import type { Source } from "../scanner/source.js";

export function snapshot(ref: string, cwd = process.cwd()): Source {
  const git = (...args: string[]) =>
    execFileSync("git", args, {
      cwd,
      maxBuffer: 256 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  const tree = git("rev-parse", "--verify", "--end-of-options", ref + "^{tree}")
    .toString()
    .trim();
  const hashes = new Map<string, string>();
  const children = new Map<string, Map<string, boolean>>();
  for (const item of git("ls-tree", "--full-tree", "-rz", tree)
    .toString()
    .split("\0")) {
    const tab = item.indexOf("\t");
    if (tab < 0) continue;
    const [mode, , hash] = item.slice(0, tab).split(" ");
    if (!mode.startsWith("100")) continue;
    const path = item.slice(tab + 1);
    hashes.set(path, hash);
    const parts = path.split("/");
    let base = "";
    parts.forEach((name, index) => {
      if (!children.has(base)) children.set(base, new Map());
      children.get(base)!.set(name, index < parts.length - 1);
      base = base ? base + "/" + name : name;
    });
  }
  return {
    name: ref,
    list: (path) =>
      Array.from(children.get(path) ?? [], ([name, dir]) => ({ name, dir })),
    read: (path) => git("cat-file", "blob", hashes.get(path)!),
  };
}
