import { bpe } from "./bpe.js";
import { fast } from "./fast.js";

export const models = [
  "o200k_base",
  "gpt-4o",
  "gpt-5",
  "cl100k_base",
  "gpt-4",
  "claude",
  "gemini",
  "fast",
];
export async function tokenizer(model = "o200k_base") {
  if (!models.includes(model))
    throw new Error("Unknown model. Choose " + models.join(", "));
  if (model === "fast") return fast;
  const modern = ["o200k_base", "gpt-4o", "gpt-5", "gemini"].includes(model);
  const count = await bpe(modern ? "o200k_base" : "cl100k_base");
  // Approximate 3.5 and 3.8 characters/token against a nominal 4-char BPE baseline.
  const ratio = model === "claude" ? 4 / 3.5 : model === "gemini" ? 4 / 3.8 : 1;
  return (text: string) => Math.round(count(text) * ratio);
}
