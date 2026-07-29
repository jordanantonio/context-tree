import { useState } from "react";
import type { FileNode } from "../src/tree.js";
import { number, shade } from "./colors.js";
import type { SelectionProps } from "./selection.js";

const columns = {
  path: "File",
  language: "Language",
  lines: "Lines",
  bytes: "Bytes",
  tokens: "Tokens",
  percentOfTotal: "Repo %",
};
type Key = keyof typeof columns;
function extension(file: FileNode) {
  const dot = file.name.lastIndexOf(".");
  return dot > 0 ? file.name.slice(dot).toLowerCase() : "(none)";
}
export function FileTable({
  items,
  selected,
  onToggle,
}: SelectionProps & { items: FileNode[] }) {
  const [query, setQuery] = useState("");
  const [ext, setExt] = useState("");
  const [key, setKey] = useState<Key>("tokens");
  const [dir, setDir] = useState(-1);
  const [limit, setLimit] = useState(100);
  const visible = items
    .filter(
      (f) =>
        (!ext || extension(f) === ext) &&
        f.path.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => dir * (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
  return (
    <section className="panel mt-5">
      <div className="row">
        <h2>
          Files <span className="muted ml-1">{number(visible.length)}</span>
        </h2>
        <div className="flex gap-2 flex-wrap">
          <input
            type="search"
            placeholder="Search paths…"
            aria-label="Search paths"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Extension"
            value={ext}
            onChange={(e) => setExt(e.target.value)}
          >
            <option value="">All extensions</option>
            {[...new Set(items.map(extension))].sort().map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="overflow-auto">
        <table>
          <thead>
            <tr>
              {(Object.keys(columns) as Key[]).map((k) => (
                <th
                  key={k}
                  aria-sort={
                    k !== key ? "none" : dir === 1 ? "ascending" : "descending"
                  }
                >
                  <button
                    onClick={() => {
                      setDir(
                        k === key
                          ? -dir
                          : k === "path" || k === "language"
                            ? 1
                            : -1,
                      );
                      setKey(k);
                    }}
                  >
                    {columns[k]}
                    {k === key ? (dir === 1 ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.slice(0, limit).map((f) => (
              <tr key={f.path}>
                <td>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected.has(f.path)}
                      onChange={() => onToggle(f)}
                    />
                    {f.path}
                  </label>
                </td>
                <td>
                  <i
                    className="dot"
                    style={{ backgroundColor: shade(f, false).color }}
                  />
                  {f.language}
                </td>
                <td>{number(f.lines)}</td>
                <td>{number(f.bytes)}</td>
                <td className="accent">{number(f.tokens)}</td>
                <td>{f.percentOfTotal.toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!visible.length && <p className="muted py-6">No matching files</p>}
      {visible.length > limit && (
        <button className="accent mt-4" onClick={() => setLimit(limit + 100)}>
          Show more
        </button>
      )}
    </section>
  );
}
