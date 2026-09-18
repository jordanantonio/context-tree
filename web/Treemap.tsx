import { useRef, useState, useEffect } from "react";
import { files } from "../src/tree.js";
import { squarify } from "./layout.js";
import { shade, number } from "./colors.js";
import { Breadcrumbs, type Navigation } from "./Breadcrumbs.js";
import type { SelectionProps } from "./selection.js";

export function Treemap(props: Navigation & SelectionProps) {
  const { trail, navigate, onToggle, selected } = props;
  const current = trail.at(-1)!;
  const [density, setDensity] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState([0, 0]);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize([entry.contentRect.width, entry.contentRect.height]),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const legend = new Map<string, string>();
  const tiles = squarify(current.children, size[0], size[1]).map(
    ({ node, x, y, w, h }) => {
      const { color, label } = shade(node, density);
      legend.set(label, color);
      const folder = node.type === "directory";
      const preview =
        folder && w > 175 && h > 145 && node.children.length > 1
          ? squarify(node.children, w - 18, h - 65).map((child) => {
              const { label, color } = shade(child.node, density);
              legend.set(label, color);
              return (
                <span
                  key={child.node.path}
                  className="mini"
                  title={
                    child.node.path +
                    " · " +
                    number(child.node.tokens) +
                    " tokens · Open " +
                    node.name
                  }
                  style={{
                    left: child.x + 7,
                    top: child.y + 54,
                    width: child.w,
                    height: child.h,
                    backgroundColor: color,
                  }}
                >
                  {child.w > 52 && child.h > 25 && (
                    <span className="block truncate px-1.5 py-1">
                      {child.node.name}
                      {child.node.type === "directory" ? "/" : ""}
                    </span>
                  )}
                </span>
              );
            })
          : null;
      const enabled = files(node).some((f) => selected.has(f.path));
      const hint =
        node.path +
        " · " +
        number(node.tokens) +
        " tokens · " +
        label +
        " · " +
        (folder ? "Open folder" : enabled ? "Deselect" : "Select");
      return (
        <button
          key={node.path}
          title={hint}
          aria-label={hint}
          className="tile"
          onClick={() => (folder ? navigate([...trail, node]) : onToggle(node))}
          style={{
            left: x,
            top: y,
            width: w,
            height: h,
            backgroundColor: preview
              ? "color-mix(in srgb," + color + " 72%, white)"
              : color,
            opacity: enabled ? 1 : 0.32,
          }}
        >
          {w > 52 && h > 26 && (
            <span className="block truncate font-semibold">
              {folder ? "▸ " : ""}
              {node.name}
            </span>
          )}
          {w > 60 && h > 54 && (
            <span className="block font-mono text-xs opacity-75">
              {number(node.tokens)}
            </span>
          )}
          {w > 112 && h > 88 && (
            <span
              className="absolute right-3 text-lg font-medium tracking-tight"
              style={{
                top: preview ? 10 : undefined,
                bottom: preview ? undefined : 8,
              }}
            >
              {((100 * node.tokens) / current.tokens).toFixed(1)}%
            </span>
          )}
          {preview}
        </button>
      );
    },
  );
  return (
    <section className="panel flex flex-col min-w-0">
      <div className="row">
        <Breadcrumbs {...props} />
        <select
          aria-label="Color by"
          value={density ? "density" : "language"}
          onChange={(e) => setDensity(e.target.value === "density")}
        >
          <option value="language">Language</option>
          <option value="density">Tokens / byte</option>
        </select>
      </div>
      <div ref={ref} className="relative graph grow overflow-hidden">
        {current.tokens === 0 ? (
          <p className="muted">No tokens in this folder</p>
        ) : (
          tiles
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs muted mt-4">
        {Array.from(legend, ([label, color]) => (
          <span key={label}>
            <i className="dot" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}
