import { gapPercent } from "@/components/compare/comparison"
import { formatMilliseconds } from "@/components/solve/formatMilliseconds"
import { runStatus } from "@/components/solve/runStatus"
import type { AlgorithmInfo } from "@/domain/algorithms"
import type { Messages } from "@/i18n/messages/en"
import type { RunRecord } from "@/solver/SolverProvider"

export type ComparisonCells = { points: string; gap: string; cost: string; time: string; visited: string; status: string }

const EMPTY = "–"

type CellInput = { info: AlgorithmInfo; record?: RunRecord; skipped: boolean; best: number | null }

function statusText(m: Messages, { record, skipped }: CellInput): string {
  if (skipped) return m.compare.skipped
  return record ? runStatus(m, record).text : m.compare.pending
}

export function comparisonCells(m: Messages, number: (value: number) => string, input: CellInput): ComparisonCells {
  const status = statusText(m, input)
  const answer = input.record?.outcome.status === "done" ? input.record.outcome.answer : null
  if (!answer) return { points: EMPTY, gap: EMPTY, cost: EMPTY, time: EMPTY, visited: EMPTY, status }
  const points = answer.found ? answer.points : null
  const gap = gapPercent(points, input.best)
  return {
    points: points === null ? EMPTY : number(points),
    gap: gap === null ? m.compare.unknownBest : `${number(Math.round(gap * 10) / 10)} %`,
    cost: answer.found ? number(answer.cost) : EMPTY,
    time: formatMilliseconds(m, number, answer.milliseconds),
    visited: input.info.exact ? number(answer.counters.visited) : EMPTY,
    status,
  }
}
