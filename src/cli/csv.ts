import { files, type Directory } from "../tree.js";
export function csv(tree: Directory) {
  const header = "path,language,tokens,bytes,lines,percentOfTotal";
  return [
    header,
    ...files(tree).map((f) =>
      [
        '"' + f.path.replaceAll('"', '""') + '"',
        f.language,
        f.tokens,
        f.bytes,
        f.lines,
        f.percentOfTotal.toFixed(4),
      ].join(","),
    ),
  ].join("\r\n");
}
