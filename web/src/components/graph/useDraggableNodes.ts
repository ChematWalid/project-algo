import type { Node, NodeChangeset } from "@xyflow/react"
import { useState } from "react"

function carryOver<N extends Node>(source: N[], shown: N[], movedIds: Set<string>): N[] {
  const shownById = new Map(shown.map((node) => [node.id, node]))
  return source.map((node) => {
    const previous = shownById.get(node.id)
    if (!previous) return node
    const position = movedIds.has(node.id) ? previous.position : node.position
    return { ...node, position, measured: previous.measured, selected: previous.selected }
  })
}

export function useDraggableNodes<N extends Node>(source: N[]) {
  const [nodes, setNodes] = useState(source)
  const [movedIds, setMovedIds] = useState<Set<string>>(new Set())
  const [placedSource, setPlacedSource] = useState(source)

  if (source !== placedSource) {
    setPlacedSource(source)
    setNodes(carryOver(source, nodes, movedIds))
  }

  const onNodesChange = (changes: NodeChangeset<N>) => {
    setNodes((current) => changes.applyTo(current))
    const movedNow = changes.getByType("position").map((change) => change.id)
    if (movedNow.length > 0) setMovedIds((current) => new Set([...current, ...movedNow]))
  }

  const resetLayout = () => {
    setMovedIds(new Set())
    setNodes(carryOver(source, nodes, new Set()))
  }

  return { nodes, onNodesChange, hasMoved: movedIds.size > 0, resetLayout }
}
