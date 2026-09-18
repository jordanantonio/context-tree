import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { tokenizer } from "../dist/tokenizers/index.js";

const run = (...args) =>
  execFileSync(process.execPath, ["dist/cli/index.js", ...args], {
    encoding: "utf8",
  });
const root = JSON.parse(run("scan", "--json"));
assert.ok(root.tokens > 0 && root.fileCount > 0);
assert.equal(
  root.tokens,
  root.children.reduce((sum, node) => sum + node.tokens, 0),
);
assert.ok(
  !root.children.some((node) =>
    ["dist", "node_modules", ".git"].includes(node.name),
  ),
);
assert.match(run("scan", "--depth", "1"), /Context window/);
assert.match(
  run("scan", "--include", "src\u002f**\u002f*.ts", "--csv"),
  /"src\/tree\.ts",TypeScript/,
);
const count = await tokenizer();
const output = run("bundle", "--budget", "500");
assert.ok(output.length > 0 && count(output) <= 500);
const dir = mkdtempSync(join(tmpdir(), "context-smoke-"));
try {
  const path = join(dir, "report.html");
  run("ui", "--out", path);
  const html = readFileSync(path, "utf8");
  assert.ok(!html.includes("<script src="));
  const payload = html.match(
    /<script id="report" type="application\/json">([\s\S]*?)<\/script>/,
  );
  assert.equal(JSON.parse(payload[1]).tree.tokens, root.tokens);
} finally {
  rmSync(dir, { force: true, recursive: true });
}
console.log(
  root.fileCount +
    " files, " +
    root.tokens +
    " tokens. All CLI smoke checks passed.",
);
