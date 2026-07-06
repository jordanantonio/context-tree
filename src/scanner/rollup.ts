import type { Directory, TreeNode } from "../tree.js"

export function directory(name:string, path:string, children: TreeNode[]): Directory {
  const result: Directory = {
    name, path, children, type: "directory",
    bytes:0, tokens:0, lines:0, fileCount:0, percentOfTotal:0
  }
  for (const child of children) {
    result.bytes += child.bytes
    result.lines += child.lines
    result.tokens += child.tokens
    result.fileCount += child.fileCount
  }
  children.sort((a,b)=>b.tokens-a.tokens || a.path.localeCompare(b.path))
  return result
}

export function assignShares(node:TreeNode, total=node.tokens) {
  node.percentOfTotal = total ? 100*node.tokens/total : 0
  if (node.type==="directory") node.children.forEach(child=>assignShares(child,total))
}
