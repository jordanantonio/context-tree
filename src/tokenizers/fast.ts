export function fast(text: string) {
  let units = 0;
  for (const character of text) units += character.charCodeAt(0) < 128 ? 1 : 4;
  return Math.ceil(units / 4);
}
