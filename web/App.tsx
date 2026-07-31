import { useMemo, useState } from "react";
import { files, type Directory, type TreeNode } from "../src/tree.js";
import { number } from "./colors.js";
import { toggle } from "./selection.js";
import { Treemap } from "./Treemap.js";
import { Gauge } from "./Gauge.js";
import { FileTable } from "./FileTable.js";
import { Breakdown } from "./Breakdown.js";
import { Export } from "./Export.js";

export function App({ tree, model }: { tree: Directory; model: string }) {
  const items = useMemo(() => files(tree), [tree]);
  const [trail, navigate] = useState([tree]);
  const [selected, setSelected] = useState(
    () => new Set(items.map((f) => f.path)),
  );
  const chosen = items.filter((f) => selected.has(f.path));
  const onToggle = (node: TreeNode) =>
    setSelected((previous) => toggle(node, previous));
  const props = { selected, onToggle, trail, navigate };
  const current = trail.at(-1)!;
  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pb-14">
      <header className="row py-5 border-b border-white/10">
        <div className="flex items-center gap-3 text-lg font-semibold tracking-tight">
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            aria-hidden="true"
            fill="var(--accent)"
          >
            <rect width="14" height="26" rx="3" />
            <rect x="16" width="10" height="15" rx="2" />
            <rect x="16" y="17" width="10" height="9" rx="2" />
          </svg>
          context-tree
        </div>
        <Export items={chosen} />
      </header>
      <div className="row pt-3 pb-2">
        <div className="min-w-0">
          <div className="eyebrow">Token map · {model}</div>
          <h1 className="text-3xl font-semibold tracking-tight truncate mt-1">
            {tree.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {[
            [tree.tokens, "Tokens"],
            [tree.fileCount, "Files"],
            [tree.lines, "Lines"],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="eyebrow">{label}</div>
              <div className="text-2xl font-medium tracking-tight">
                {number(Number(value))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-5">
        <Treemap {...props} />
        <aside className="flex flex-col gap-5 min-w-0">
          <Gauge tokens={chosen.reduce((sum, f) => sum + f.tokens, 0)} />
          <Breakdown {...props} />
        </aside>
      </div>
      <FileTable key={current.path} items={files(current)} {...props} />
      <footer className="muted text-xs mt-5">
        The gauge counts selected source across all folders using {model}.
        Bundle markup adds tokens. Costs are illustrative.
      </footer>
    </main>
  );
}
