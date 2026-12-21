import type { Node } from "@xyflow/react"

export type ServiceNodeData = {
  name: string
  cost: number
  wantedPoints: number
  enabled: boolean | null
}

export type ClauseNodeData = {
  label: string
  kind: "rule" | "wish"
  points: number | null
}

export type ServiceNodeType = Node<ServiceNodeData, "service">
export type ClauseNodeType = Node<ClauseNodeData, "clause">
export type ProblemNode = ServiceNodeType | ClauseNodeType
