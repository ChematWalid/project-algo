import type { Node } from "@xyflow/react"

export type ClauseKind = "rule" | "wish"

export type ServiceNodeData = {
  name: string
  cost: number
  enabled: boolean | null
}

export type ClauseNodeData = {
  kind: ClauseKind
  sentence: string
  points: number | null
  met: boolean | null
}

export type ColumnNodeData = {
  title: string
  hint: string
}

export type ServiceNodeType = Node<ServiceNodeData, "service">
export type ClauseNodeType = Node<ClauseNodeData, "clause">
export type ColumnNodeType = Node<ColumnNodeData, "column">
export type ProblemNode = ServiceNodeType | ClauseNodeType | ColumnNodeType
