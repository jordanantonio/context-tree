import type { Directory } from "../src/tree.js";
export interface Navigation {
  trail: Directory[];
  navigate: (trail: Directory[]) => void;
}
export function Breadcrumbs({ trail, navigate }: Navigation) {
  return (
    <nav
      aria-label="Folder"
      className="flex flex-wrap gap-2 items-center min-w-0"
    >
      {trail.map((dir, i) => (
        <span className="inline-flex items-center gap-2 min-w-0" key={dir.path}>
          {i > 0 && <span className="muted">/</span>}
          <button
            className="crumb truncate"
            onClick={() => navigate(trail.slice(0, i + 1))}
            aria-current={i === trail.length - 1 ? "page" : undefined}
          >
            {dir.name}
          </button>
        </span>
      ))}
    </nav>
  );
}
