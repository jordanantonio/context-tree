import {extname} from "node:path"
const languages = new Map(Object.entries({
  TypeScript:"ts tsx cts mts", JavaScript:"js jsx mjs cjs", Markdown:"md mdx",
  Python:"py pyw pyi", Rust:"rs", Go:"go", Ruby:"rb", Java:"java", Kotlin:"kt kts",
  Swift:"swift", C:"c h", "C++":"cpp cxx cc hpp", "C#":"cs", PHP:"php",
  CSS:"css scss less", HTML:"html htm", Vue:"vue", Svelte:"svelte",
  JSON:"json jsonc jsonl", YAML:"yaml yml", TOML:"toml", Shell:"sh bash zsh",
  SQL:"sql", XML:"xml svg", Dart:"dart", Lua:"lua", Text:"txt"
}).flatMap(([language, extensions])=>extensions.split(" ").map(ext=>[ext,language] as const)))

export function languageOf(name:string) {
  if (name==="Dockerfile" || name==="Makefile") return name
  return languages.get(extname(name).slice(1).toLowerCase()) ?? "Other"
}

export function lineCount(text:string) {
  if (!text) return 0
  return (text.match(/\r\n?|\n/g)?.length ?? 0) + Number(!/[\r\n]$/.test(text))
}
