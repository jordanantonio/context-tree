export type Encoding = "o200k_base" | "cl100k_base";
export async function bpe(encoding: Encoding) {
  const { countTokens } =
    encoding === "o200k_base"
      ? await import("gpt-tokenizer/encoding/o200k_base")
      : await import("gpt-tokenizer/encoding/cl100k_base");
  const options = { disallowedSpecial: new Set<string>() };
  return (text: string) => countTokens(text, options);
}
