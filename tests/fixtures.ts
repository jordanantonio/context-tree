import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { onTestFinished } from "vitest";

export function fixture(entries: Record<string, string | Buffer>) {
  const root = mkdtempSync(join(tmpdir(), "context tree-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, data] of Object.entries(entries)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), data);
  }
  return root;
}
export const count = (text: string) => text.length;
