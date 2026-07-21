import type { FileNode } from "../tree.js";
function escape(text: string) {
  return text
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "�")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
export function xmlFile(file: FileNode) {
  const path = escape(file.path)
    .replaceAll("\n", "&#10;")
    .replaceAll("\r", "&#13;")
    .replaceAll("\t", "&#9;");
  return (
    '<file path="' + path + '">' + escape(file.content ?? "") + "</file>\n"
  );
}
