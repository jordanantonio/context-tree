#!/usr/bin/env node
import { Command } from "commander";
import { addScan } from "./scan.js";
import { addUi } from "./ui.js";
import { addDiff } from "./diff.js";
import { addBundle } from "./bundle.js";

const program = new Command()
  .name("context-tree")
  .description("Explore repository token usage");
addScan(program);
addUi(program);
addDiff(program);
addBundle(program);
try {
  await program.parseAsync();
} catch (error) {
  console.error(
    "context-tree:",
    error instanceof Error ? error.message : error,
  );
  process.exitCode = 1;
}
