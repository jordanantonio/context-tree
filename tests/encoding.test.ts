import { expect, it } from "vitest";
import { tokenizer } from "../src/tokenizers/index.js";

it.each([
  ["gpt-4", 9],
  ["cl100k_base", 9],
  ["gpt-4o", 8],
  ["gpt-5", 8],
  ["o200k_base", 8],
] as const)("counts %s", async (model, n) => {
  const count = await tokenizer(model);
  expect(count("お誕生日おめでとう")).toBe(n);
  expect(count("Hello, world!")).toBe(4);
  expect(count("<|endoftext|>")).toBeGreaterThan(1);
  expect(count("")).toBe(0);
});
it.each(["claude", "gemini", "fast"])("estimates %s", async (model) => {
  const count = await tokenizer(model);
  expect(count("abc def".repeat(50))).toBeGreaterThan(70);
  expect(count("")).toBe(0);
});
it("rejects invalid model names", async () => {
  await expect(tokenizer("missing")).rejects.toThrow(/Unknown/);
});
