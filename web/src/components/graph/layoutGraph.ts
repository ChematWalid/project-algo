import dagre from "@dagrejs/dagre"
import { Position, type Edge, type Node } from "@xyflow/react"

export type NodeSize = { width: number; height: number }

export function layoutGraph<N extends Node>(nodes: N[], edges: Edge[], sizeOf: (node: N) => NodeSize): N[] {
  const graph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}))
  graph.setGraph({ rankdir: "LR", nodesep: 24, ranksep: 72 })
  for (const node of nodes) graph.setNode(node.id, { ...sizeOf(node) })
  for (const edge of edges) graph.setEdge(edge.source, edge.target)
  dagre.layout(graph)
  return nodes.map((node) => {
    const { x, y } = graph.node(node.id)
    const { width, height } = sizeOf(node)
    return {
      ...node,
      position: { x: x - width / 2, y: y - height / 2 },
      width,
      height,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    }
  })
}
