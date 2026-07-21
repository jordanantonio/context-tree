import { writeFileSync } from "node:fs";
import { Command, Option } from "commander";
import { scan } from "../scanner/index.js";
import { files } from "../tree.js";
import { pack } from "../bundle/budget.js";
import type { Format } from "../bundle/index.js";
import { filters, integer, settings, type Options } from "./options.js";

export function addBundle(program: Command) {
  filters(
    program.command("bundle [path]").description("Export source for a prompt"),
  )
    .option("--out <file>", "write to file instead of stdout")
    .option("--budget <tokens>", "maximum serialized tokens", integer, Infinity)
    .addOption(
      new Option("--format <type>").choices(["xml", "markdown"]).default("xml"),
    )
    .action(
      async (
        path = ".",
        options: Options & { out?: string; budget: number; format: Format },
      ) => {
        const config = await settings(options);
        const root = scan(path, { ...config, content: true });
        const text = pack(
          files(root),
          options.format,
          config.count,
          options.budget,
        );
        if (options.out) writeFileSync(options.out, text, { mode: 0o600 });
        else process.stdout.write(text);
      },
    );
}
