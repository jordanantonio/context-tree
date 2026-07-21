import { Command, Option } from "commander";
import { scan } from "../scanner/index.js";
import { filters, integer, settings, type Options } from "./options.js";
import { renderTree, number } from "./tree.js";
import { summary } from "./summary.js";
import { csv } from "./csv.js";

interface ReportOptions extends Options {
  depth?: number;
  top?: number;
  json?: boolean;
  csv?: boolean;
}
export function addScan(program: Command) {
  filters(program.command("scan [path]").description("Measure a directory"))
    .option("--depth <n>", "terminal tree depth", integer)
    .option("--top <n>", "largest files to list", integer, 10)
    .addOption(new Option("--json", "emit hierarchical JSON").conflicts("csv"))
    .option("--csv", "emit file rows")
    .action(async (path = ".", options: ReportOptions) => {
      const config = await settings(options);
      const tree = scan(path, config);
      if (options.json) console.log(JSON.stringify(tree, null, 2));
      else if (options.csv) console.log(csv(tree));
      else
        console.log(
          [
            "context-tree  /  " +
              config.model +
              "  ·  " +
              number(tree.fileCount) +
              " files  ·  " +
              number(tree.tokens) +
              " tokens",
            renderTree(tree, options.depth),
            summary(tree, options.top),
          ].join("\n\n"),
        );
    });
}
