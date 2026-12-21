import type { Node, NodeChangeset, XYPosition } from "@xyflow/react"
import { useMemo, useState } from "react"

export function useDraggableNodes<N extends Node>(nodes: N[]) {
  const [moved, setMoved] = useState<Record<string, XYPosition>>({})

  const placed = useMemo(() => nodes.map((node) => (moved[node.id] ? { ...node, position: moved[node.id] } : node)), [nodes, moved])

  const onNodesChange = (changes: NodeChangeset<N>) => {
    const positions = changes.getByType("position").flatMap((change) => (change.position ? [[change.id, change.position] as const] : []))
    if (positions.length > 0) setMoved((current) => ({ ...current, ...Object.fromEntries(positions) }))
  }

  return { nodes: placed, onNodesChange, hasMoved: Object.keys(moved).length > 0, resetLayout: () => setMoved({}) }
}
