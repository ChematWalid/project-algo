import type { AlgorithmId } from "@/domain/algorithms"

export type NodeOutcome = "explored" | "budget" | "rule" | "bound" | "best"

export type TreeNodeData = {
  parent: number
  service: number
  enabled: boolean
  cost: number
  points: number
  ceiling: number
  best: number
  outcome: NodeOutcome
}

export type SearchCounters = {
  visited: number
  prunedByBudget: number
  prunedByRules: number
  prunedByBound: number
}

export type SolverAnswer = {
  ok: true
  found: boolean
  points: number
  cost: number
  enabled: string[]
  counters: SearchCounters
  milliseconds: number
  tree: TreeNodeData[]
}

export type SolverFailure = { ok: false; error: string }

export type SolveRequest = {
  instanceJson: string
  algorithm: AlgorithmId
  withTree: boolean
}

export type SolveOutcome =
  | { status: "done"; answer: SolverAnswer }
  | { status: "invalid"; error: string }
  | { status: "timeout" }
  | { status: "cancelled" }
  | { status: "crashed"; error: string }

export type WorkerRequest = SolveRequest & { id: number }
export type WorkerAnswer = { id: number; json: string } | { id: number; crash: string }
export type WorkerResponse = WorkerAnswer | { ready: true }
