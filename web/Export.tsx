import { useState } from "react";
import { bundle, type Format } from "../src/bundle/index.js";
import type { FileNode } from "../src/tree.js";

export function Export({ items }: { items: FileNode[] }) {
  const [format, setFormat] = useState<Format>("xml");
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(bundle(items, format));
      setMessage("Copied");
    } catch {
      setMessage("Clipboard unavailable. Use Download.");
    }
    setTimeout(() => setMessage(""), 3000);
  }
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([bundle(items, format)], { type: "text/plain;charset=utf-8" }),
    );
    link.download = "context." + (format === "xml" ? "xml" : "md");
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span role="status" className="text-xs muted mr-1">
        {message || items.length + " selected"}
      </span>
      <select
        value={format}
        aria-label="Bundle format"
        onChange={(e) => setFormat(e.target.value as Format)}
      >
        <option value="xml">XML</option>
        <option value="markdown">Markdown</option>
      </select>
      <button disabled={!items.length} className="action" onClick={copy}>
        Copy
      </button>
      <button
        disabled={!items.length}
        className="action primary"
        onClick={download}
      >
        Download ↓
      </button>
    </div>
  );
}
