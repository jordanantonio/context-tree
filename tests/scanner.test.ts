import { expect, it } from "vitest";
import { fixture, count } from "./fixtures.js";
import { scan } from "../src/scanner/index.js";
import { files } from "../src/tree.js";

it("inherits patterns and permits local exceptions", () => {
  const root = fixture({
    ".gitignore": "*.ts\nlogs/\n",
    ".contextignore": "secret*\n",
    "nested/.gitignore": "!ok.ts\n/local.js",
    "foo.ts": "x",
    "logs/a.js": "x",
    "nested/ok.ts": "x",
    "nested/local.js": "x",
    "nested/secret.js": "x",
    "local.js": "xx",
  });
  expect(
    files(scan(root, { count, include: ["**/*.{ts,js}"] })).map((f) => f.path),
  ).toEqual(["local.js", "nested/ok.ts"]);
});
it("prunes excluded directories and thresholds before aggregation", () => {
  const root = fixture({
    "test/x.ts": "xxx",
    "a.ts": "x",
    "b.ts": "xx",
    "a.py": "xxx",
  });
  expect(
    scan(root, {
      count,
      minTokens: 2,
      include: ["**/*.ts"],
      exclude: ["test"],
    }),
  ).toMatchObject({ tokens: 2, fileCount: 1 });
});
