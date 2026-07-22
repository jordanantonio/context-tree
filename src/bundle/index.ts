import type { FileNode } from "../tree.js";
import { xmlFile } from "./xml.js";
export type Format = "xml" | "markdown";

function markdownFile(file: FileNode) {
  const text = file.content ?? "";
  const longest = Array.from(text.matchAll(/`+/g)).reduce(
    (n, m) => Math.max(n, m[0].length),
    2,
  );
  const fence = "`".repeat(longest + 1);
  const path = file.path
    .replace(/[\r\n]/g, " ")
    .replace(/[\\`*_{}[\]()<>#]/g, "\\$&");
  return (
    "## " +
    path +
    "\n\n" +
    fence +
    (file.language === "Other" ? "text" : file.language.toLowerCase()) +
    "\n" +
    text +
    (text.endsWith("\n") ? "" : "\n") +
    fence +
    "\n\n"
  );
}
export function bundle(files: FileNode[], format: Format) {
  if (!files.length) return "";
  if (format === "markdown") return files.map(markdownFile).join("");
  return "<context>\n" + files.map(xmlFile).join("") + "</context>\n";
}
