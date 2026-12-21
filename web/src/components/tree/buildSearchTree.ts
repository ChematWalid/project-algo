import type { Edge } from "@xyflow/react"

import { layoutTree } from "@/components/tree/layoutTree"
import type { SearchNodeType } from "@/components/tree/treeTypes"
import type { NodeOutcome, TreeNodeData } from "@/solver/solverTypes"

const NODE_WIDTH = 156
const NODE_HEIGHT = 76
const COLUMN_WIDTH = NODE_WIDTH + 16
const ROW_HEIGHT = NODE_HEIGHT + 48

export type TreeText = {
  title: (node: TreeNodeData) => string
  cost: (value: number) => string
  points: (value: number) => string
  ceiling: (value: number) => string
  outcome: (outcome: NodeOutcome) => string
}

export function buildSearchTree(tree: TreeNodeData[], text: TreeText) {
  const positions = layoutTree(tree, COLUMN_WIDTH, ROW_HEIGHT)
  const nodes: SearchNodeType[] = tree.map((node, index) => ({
    id: String(index),
    type: "search",
    position: positions[index],
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
    ariaLabel: [text.title(node), text.points(node.points), text.ceiling(node.ceiling), text.cost(node.cost), text.outcome(node.outcome)].join(", "),
    data: {
      title: text.title(node),
      cost: text.cost(node.cost),
      points: text.points(node.points),
      ceiling: text.ceiling(node.ceiling),
      outcome: node.outcome,
      outcomeLabel: text.outcome(node.outcome),
      current: false,
    },
  }))
  const edges: Edge[] = tree.flatMap((node, index) =>
    node.parent < 0 ? [] : [{ id: `${node.parent}-${index}`, source: String(node.parent), target: String(index), className: node.enabled ? "edge-on" : "edge-off" }],
  )
  return { nodes, edges }
}

export function visibleUpTo(laidOut: ReturnType<typeof buildSearchTree>, step: number) {
  const nodes = laidOut.nodes.map((node, index) => ({
    ...node,
    hidden: index >= step,
    data: index === step - 1 ? { ...node.data, current: true } : node.data,
  }))
  return { nodes, edges: laidOut.edges.map((edge) => ({ ...edge, hidden: Number(edge.target) >= step })) }
}
