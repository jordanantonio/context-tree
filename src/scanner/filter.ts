import picomatch from "picomatch";
export interface Filters {
  include?: string[];
  exclude?: string[];
}
export function pathFilter({ include = [], exclude = [] }: Filters) {
  const options = { dot: true, nonegate: true };
  const keep = picomatch(include, options);
  const omit = picomatch(exclude, options);
  return (path: string, dir: boolean) =>
    !omit(path) && (dir || !include.length || keep(path));
}
