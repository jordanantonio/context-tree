import { expect, it } from "vitest";
import { symlinkSync } from "node:fs";
import { join } from "node:path";
import { fixture, count } from "./fixtures.js";
import { scan } from "../src/scanner/index.js";

it("avoids binary data, generated content and symlink cycles", () => {
  const root = fixture({
    "asset.PNG": "abc",
    stuff: "a".repeat(9000) + "\0",
    "node_modules/x": "x",
    ".git/config": "x",
    "Cargo.lock": "x",
    "package-lock.json": "{}",
    "a.ts": "é\r\nx\n",
  });
  symlinkSync(root, join(root, "loop"), "dir");
  const { children } = scan(root, { count });
  expect(children).toMatchObject([
    { bytes: 6, lines: 2, language: "TypeScript" },
  ]);
  expect(children[0]).not.toHaveProperty("content");
});
