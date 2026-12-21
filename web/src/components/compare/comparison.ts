import { algorithmInfo, type AlgorithmId } from "@/domain/algorithms"
import type { RunRecord } from "@/solver/SolverProvider"

export type Comparison = Partial<Record<AlgorithmId, RunRecord>>

export function bestKnownPoints(comparison: Comparison): number | null {
  let best: number | null = null
  for (const record of Object.values(comparison)) {
    if (!record || !algorithmInfo(record.algorithm).exact || record.outcome.status !== "done") continue
    const { answer } = record.outcome
    if (answer.found && (best === null || answer.points > best)) best = answer.points
  }
  return best
}

export function gapPercent(points: number | null, best: number | null): number | null {
  if (best === null || best === 0) return null
  return (100 * (best - (points ?? 0))) / best
}
