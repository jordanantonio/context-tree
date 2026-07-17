import { Command, InvalidArgumentError } from "commander";
import type { Filters } from "../scanner/filter.js";
import { models, tokenizer } from "../tokenizers/index.js";

export interface Options extends Filters {
  model: string;
  fast?: boolean;
  minTokens?: number;
}
export function integer(input: string) {
  const value = Number(input);
  if (!/^\d+$/.test(input) || !Number.isSafeInteger(value))
    throw new InvalidArgumentError("Expected a non-negative integer");
  return value;
}
function repeat(value: string, previous: string[] = []) {
  return previous.concat(value);
}
export function filters(cmd: Command) {
  return cmd
    .option("--model <name>", models.join(", "), "o200k_base")
    .option("--fast", "use the lightweight estimator")
    .option("--include <glob>", "keep matching paths (repeatable)", repeat)
    .option("--exclude <glob>", "skip matching paths (repeatable)", repeat)
    .option("--min-tokens <n>", "skip smaller files", integer);
}
export async function settings(options: Options) {
  const model = options.fast ? "fast" : options.model;
  return { ...options, model, count: await tokenizer(model) };
}
