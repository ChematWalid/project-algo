import type { Node, NodeChangeset, XYPosition } from "@xyflow/react"
import { useMemo, useState } from "react"

export function useDraggableNodes<N extends Node>(nodes: N[]) {
  const [moved, setMoved] = useState<Record<string, XYPosition>>({})
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const placed = useMemo(
    () => nodes.map((node) => ({ ...node, position: moved[node.id] ?? node.position, selected: selected.has(node.id) })),
    [nodes, moved, selected],
  )

  const onNodesChange = (changes: NodeChangeset<N>) => {
    const positions = changes.getByType("position").flatMap((change) => (change.position ? [[change.id, change.position] as const] : []))
    if (positions.length > 0) setMoved((current) => ({ ...current, ...Object.fromEntries(positions) }))
    const selections = changes.getByType("select")
    if (selections.length === 0) return
    setSelected((current) => {
      const next = new Set(current)
      for (const change of selections) {
        if (change.selected) next.add(change.id)
        else next.delete(change.id)
      }
      return next
    })
  }

  return { nodes: placed, onNodesChange, hasMoved: Object.keys(moved).length > 0, resetLayout: () => setMoved({}) }
}
