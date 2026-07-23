import { scan, type ScanOptions } from "../scanner/index.js";
import { files } from "../tree.js";
import { snapshot } from "./source.js";
export function compare(
  a: string,
  b: string,
  options: ScanOptions,
  cwd?: string,
) {
  const before = scan(snapshot(a, cwd), options);
  const after = scan(snapshot(b, cwd), options);
  const left = new Map(files(before).map((f) => [f.path, f.tokens]));
  const right = new Map(files(after).map((f) => [f.path, f.tokens]));
  const paths = new Set([...left.keys(), ...right.keys()]);
  const changes = Array.from(paths, (path) => {
    const from = left.get(path) ?? 0;
    const to = right.get(path) ?? 0;
    return { path, from, to, delta: to - from };
  })
    .filter((row) => row.delta !== 0)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  return {
    before: before.tokens,
    after: after.tokens,
    delta: after.tokens - before.tokens,
    changes,
  };
}
