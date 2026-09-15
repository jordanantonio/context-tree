import { writeFileSync } from "node:fs";
import { Command } from "commander";
import open from "open";
import { render } from "../report/render.js";
import { serve } from "../report/server.js";
import { scan } from "../scanner/index.js";
import { filters, integer, settings, type Options } from "./options.js";

export function addUi(program: Command) {
  filters(
    program
      .command("ui [path]")
      .description("Explore a snapshot containing full source text"),
  )
    .option("--out <file>", "write a standalone HTML report")
    .option("--port <n>", "listen on a fixed local port", integer)
    .option("--no-open", "do not launch a browser")
    .action(
      async (
        path = ".",
        options: Options & { out?: string; port?: number; open: boolean },
      ) => {
        const config = await settings(options);
        const html = render(
          scan(path, { ...config, content: true }),
          config.model,
        );
        if (options.out) {
          writeFileSync(options.out, html, { mode: 0o600 });
          console.error("Saved report with embedded source to " + options.out);
          return;
        }
        const { url } = await serve(html, options.port);
        console.log("Local report (Ctrl+C to stop): " + url);
        if (options.open)
          await open(url).catch(() => console.warn("Open the link manually."));
      },
    );
}
