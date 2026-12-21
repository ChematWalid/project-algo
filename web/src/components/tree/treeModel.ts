import type { NodeOutcome, TreeNodeData } from "@/solver/solverTypes"

export const OUTCOMES: NodeOutcome[] = ["explored", "budget", "rule", "bound", "best"]

export function bestUpTo(tree: TreeNodeData[], step: number): number | null {
  let best = tree.length > 0 && tree[0].best >= 0 ? tree[0].best : null
  for (const node of tree.slice(0, step)) {
    if (node.outcome === "best" && (best === null || node.ceiling > best)) best = node.ceiling
  }
  return best
}

export function depthOf(tree: TreeNodeData[], index: number): number {
  let depth = 0
  for (let current = tree[index].parent; current >= 0; current = tree[current].parent) depth += 1
  return depth
}
