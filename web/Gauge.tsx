import { useState } from "react";
import { usage, windows } from "../src/models/windows.js";
import { number } from "./colors.js";
export function Gauge({ tokens }: { tokens: number }) {
  const [index, setIndex] = useState(0);
  const target = windows[index];
  const { fill, remaining, cost } = usage(tokens, target);
  return (
    <section className="panel">
      <div className="row">
        <h2>Context window</h2>
        <select
          aria-label="Context window"
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {windows.map((w, i) => (
            <option key={w.name} value={i}>
              {w.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex justify-between items-baseline gap-2">
        <strong className="text-2xl font-medium tracking-tight">
          {number(tokens)}{" "}
          <span className="muted text-sm">/ {number(target.capacity)}</span>
        </strong>
        <span className={remaining < 0 ? "danger" : "accent"}>
          {fill.toFixed(1)}%
        </span>
      </div>
      <div className="meter my-3">
        <div
          style={{
            width: Math.min(fill, 100) + "%",
            background: remaining < 0 ? "#ff988c" : "var(--accent)",
          }}
        />
      </div>
      <div className="flex justify-between muted text-xs">
        <span>
          {number(Math.abs(remaining))} {remaining < 0 ? "over" : "left"}
        </span>
        <span title="Illustrative input rate per million tokens">
          ~${cost.toFixed(4)} input
        </span>
      </div>
    </section>
  );
}
