export interface Metrics {
  tokens: number
  bytes: number
  lines: number
  fileCount: number
  percentOfTotal: number
}

interface BaseNode extends Metrics {
  name: string
  path: string
}
export interface FileNode extends BaseNode {
  type: "file"
  language: string
  content?: string
}
export interface Directory extends BaseNode {
  type: "directory"
  children: TreeNode[]
}
export type TreeNode = Directory | FileNode

export function files(node: TreeNode): FileNode[] {
  return node.type === "file" ? [node] : node.children.flatMap(files)
}
