import type { TreeNodeData } from "@/solver/solverTypes"

export type TreePosition = { x: number; y: number }

export function layoutTree(tree: TreeNodeData[], columnWidth: number, rowHeight: number): TreePosition[] {
  const children: number[][] = tree.map(() => [])
  tree.forEach((node, index) => node.parent >= 0 && children[node.parent].push(index))
  const positions: TreePosition[] = tree.map(() => ({ x: 0, y: 0 }))
  let nextLeaf = 0

  const place = (index: number, depth: number): number => {
    const kids = children[index]
    const x = kids.length === 0 ? nextLeaf++ * columnWidth : kids.map((kid) => place(kid, depth + 1)).reduce((sum, value) => sum + value, 0) / kids.length
    positions[index] = { x, y: depth * rowHeight }
    return x
  }

  if (tree.length > 0) place(0, 0)
  return positions
}
