import type { Node } from "@xyflow/react"

import type { NodeOutcome } from "@/solver/solverTypes"

export type SearchNodeData = {
  title: string
  cost: string
  points: string
  ceiling: string
  outcome: NodeOutcome
  outcomeLabel: string
  current: boolean
}

export type SearchNodeType = Node<SearchNodeData, "search">
