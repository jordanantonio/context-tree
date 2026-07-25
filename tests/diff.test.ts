import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { compare } from "../src/git/diff.js";
import { fixture, count } from "./fixtures.js";
it("reads snapshots independently of the working tree", () => {
  const cwd = fixture({
    "dir/a b": "123",
    removed: "12",
    ".contextignore": "ignored",
    ignored: "xx",
  });
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "-b", "main");
  git("add", "-f", ".");
  const a = git("write-tree");
  unlinkSync(join(cwd, "removed"));
  writeFileSync(join(cwd, "dir/a b"), "12");
  writeFileSync(join(cwd, "added"), "1234");
  writeFileSync(join(cwd, "ignored"), "");
  git("add", "-f", ".");
  const b = git("write-tree");
  writeFileSync(join(cwd, "added"), "");
  expect(compare(a, b, { count }, cwd)).toMatchObject({
    delta: 1,
    changes: [
      { path: "added", delta: 4 },
      { path: "removed", delta: -2 },
      { path: "dir/a b", delta: -1 },
    ],
  });
});
