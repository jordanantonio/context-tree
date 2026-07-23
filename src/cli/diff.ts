import { Command } from "commander";
import pc from "picocolors";
import { compare } from "../git/diff.js";
import { filters, settings, type Options } from "./options.js";
import { safe, number } from "./tree.js";

function signed(n: number) {
  return n > 0 ? pc.red("+" + number(n)) : n < 0 ? pc.green(number(n)) : "0";
}

export function addDiff(program: Command) {
  filters(
    program
      .command("diff <refA> <refB>")
      .description("Compare two Git snapshots"),
  )
    .option("--json", "print machine-readable changes")
    .action(
      async (a: string, b: string, options: Options & { json?: boolean }) => {
        const report = compare(a, b, await settings(options));
        if (options.json) {
          console.log(JSON.stringify(report, null, 2));
          return;
        }
        console.log(
          number(report.before) +
            " → " +
            number(report.after) +
            " tokens (" +
            signed(report.delta) +
            ")",
        );
        for (const row of report.changes)
          console.log(
            signed(row.delta),
            safe(row.path),
            "(" + row.from + " → " + row.to + ")",
          );
      },
    );
}
