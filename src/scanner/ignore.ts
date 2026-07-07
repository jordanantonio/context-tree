import ignore from "ignore";

export interface Rules {
  base: string;
  matcher: ReturnType<typeof ignore>;
}
export function localRules(base: string, patterns: string[]): Rules {
  return {
    base,
    matcher: ignore({ ignorecase: false }).add(patterns.join("\n")),
  };
}
export function ignored(rules: Rules[], path: string, directory: boolean) {
  for (let i = rules.length - 1; i >= 0; i--) {
    const { base, matcher } = rules[i];
    const result = matcher.test(
      path.slice(base.length) + (directory ? "/" : ""),
    );
    if (result.ignored || result.unignored) return result.ignored;
  }
  return false;
}
