import { readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";

export interface Source {
  name: string;
  list: (path: string) => { name: string; dir: boolean }[];
  read: (path: string) => Buffer;
}
export function disk(root: string): Source {
  const base = resolve(root);
  return {
    name: basename(base) || base,
    list: (path) =>
      readdirSync(resolve(base, path), { withFileTypes: true })
        .filter((entry) => entry.isDirectory() || entry.isFile())
        .map((entry) => ({ name: entry.name, dir: entry.isDirectory() })),
    read: (path) => readFileSync(resolve(base, path)),
  };
}
