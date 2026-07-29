import { files, type Directory } from "../src/tree.js";
import { state, type SelectionProps } from "./selection.js";
import { number, shade } from "./colors.js";
import type { Navigation } from "./Breadcrumbs.js";

export function Breakdown({
  trail,
  navigate,
  selected,
  onToggle,
}: SelectionProps & Navigation) {
  const current: Directory = trail.at(-1)!;
  return (
    <section className="panel grow">
      <div className="row">
        <h2>Folder breakdown</h2>
        <button className="accent text-xs" onClick={() => onToggle(current)}>
          {state(files(current), selected).all
            ? "Clear folder"
            : "Select folder"}
        </button>
      </div>
      <div className="overflow-auto max-h-64">
        {current.children.map((node) => {
          const { all, partial } = state(files(node), selected);
          return (
            <div key={node.path} className="flex gap-3 items-center py-2">
              <input
                type="checkbox"
                aria-label={"Include " + node.path}
                ref={(el) => {
                  if (el) el.indeterminate = partial;
                }}
                checked={all}
                onChange={() => onToggle(node)}
              />
              <button
                className="grow text-left min-w-0"
                onClick={() =>
                  node.type === "directory"
                    ? navigate([...trail, node])
                    : onToggle(node)
                }
              >
                <span className="flex justify-between items-center gap-2 mb-1 text-sm">
                  <span className="truncate">
                    {node.name}
                    {node.type === "directory" ? "/" : ""}
                  </span>
                  <span className="muted font-mono text-xs">
                    {number(node.tokens)}
                  </span>
                </span>
                <span className="block h-1 rounded-full bg-white/5">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width:
                        (current.tokens
                          ? (100 * node.tokens) / current.tokens
                          : 0) + "%",
                      background: shade(node, false).color,
                    }}
                  />
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
