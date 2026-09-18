import { resolve } from "node:path";
import { disk, type Source } from "./source.js";
import { pathFilter, type Filters } from "./filter.js";
import { ignored, localRules, type Rules } from "./ignore.js";
import { skipName, isBinary } from "./defaults.js";
import { languageOf, lineCount } from "./metadata.js";
import { directory, assignShares } from "./rollup.js";
import type { Directory, TreeNode } from "../tree.js";

export interface ScanOptions extends Filters {
  count: (text: string) => number;
  content?: boolean;
  out?: string;
  minTokens?: number;
}
export function scan(input: Source | string, options: ScanOptions): Directory {
  const source = typeof input === "string" ? disk(input) : input;
  const output = options.out && resolve(options.out);
  const match = pathFilter(options);
  function visit(name: string, path: string, parents: Rules[]): Directory {
    const entries = source.list(path);
    const prefix = path ? path + "/" : "";
    const patterns = [".gitignore", ".contextignore"]
      .filter((file) => entries.some((e) => !e.dir && e.name === file))
      .map((file) => source.read(prefix + file).toString());
    const rules = patterns.length
      ? [...parents, localRules(prefix, patterns)]
      : parents;
    const children: TreeNode[] = [];
    for (const entry of entries) {
      const { name, dir } = entry;
      const relative = prefix + name;
      if (
        (output &&
          typeof input === "string" &&
          resolve(input, relative) === output) ||
        skipName(name) ||
        !match(relative, dir) ||
        ignored(rules, relative, dir)
      )
        continue;
      if (dir) {
        const child = visit(name, relative, rules);
        if (child.fileCount) children.push(child);
        continue;
      }
      const data = source.read(relative);
      if (isBinary(data)) continue;
      const text = data.toString();
      const tokens = options.count(text);
      if (tokens < (options.minTokens ?? 0)) continue;
      children.push({
        name,
        path: relative,
        type: "file",
        tokens,
        bytes: data.length,
        language: languageOf(name),
        lines: lineCount(text),
        fileCount: 1,
        percentOfTotal: 0,
        ...(options.content ? { content: text } : {}),
      });
    }
    return directory(name, path, children);
  }
  const root = visit(source.name, "", []);
  assignShares(root);
  return root;
}
