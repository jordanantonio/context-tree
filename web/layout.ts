export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export function squarify<T extends { tokens: number }>(
  nodes: T[],
  width: number,
  height: number,
) {
  const items = nodes
    .filter((n) => n.tokens > 0)
    .sort((a, b) => b.tokens - a.tokens);
  const total = items.reduce((sum, n) => sum + n.tokens, 0);
  const tiles: (Box & { node: T })[] = [];
  if (!total || width <= 0 || height <= 0) return tiles;
  const scale = (width * height) / total;
  let x = 0,
    y = 0,
    w = width,
    h = height;
  for (let start = 0; start < items.length;) {
    const sideways = w >= h;
    const side = Math.min(w, h);
    const max = items[start].tokens * scale;
    let end = start,
      sum = 0,
      worst = Infinity;
    // The first and last rectangles bound the aspect ratio of a sorted strip.
    while (end < items.length) {
      const min = items[end].tokens * scale;
      const next = sum + min;
      const thickness = next / side;
      const score = Math.max(max / thickness ** 2, thickness ** 2 / min);
      if (score > worst) break;
      sum = next;
      worst = score;
      end++;
    }
    const size = end === items.length ? Math.max(w, h) : sum / side;
    let offset = 0;
    for (let i = start; i < end; i++) {
      const node = items[i];
      const length =
        i === end - 1 ? side - offset : (side * node.tokens * scale) / sum;
      tiles.push(
        sideways
          ? { node, x, y: y + offset, w: size, h: length }
          : { node, x: x + offset, y, w: length, h: size },
      );
      offset += length;
    }
    if (sideways) {
      x += size;
      w -= size;
    } else {
      y += size;
      h -= size;
    }
    start = end;
  }
  return tiles;
}
