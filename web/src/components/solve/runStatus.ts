import { algorithmInfo } from "@/domain/algorithms"
import { format } from "@/i18n/locales"
import type { Messages } from "@/i18n/messages/en"
import type { RunRecord } from "@/solver/SolverProvider"

export type StatusTone = "success" | "neutral" | "warning" | "error"

export type RunStatus = { tone: StatusTone; text: string; detail?: string }

export function runStatus(m: Messages, record: RunRecord): RunStatus {
  const { outcome } = record
  const exact = algorithmInfo(record.algorithm).exact
  switch (outcome.status) {
    case "done":
      if (outcome.answer.found) return { tone: exact ? "success" : "neutral", text: exact ? m.solve.optimal : m.solve.answer }
      return { tone: "warning", text: exact ? m.solve.noValidChoice : m.solve.gaveUp }
    case "timeout":
      return { tone: "warning", text: format(m.solve.timeout, { count: record.timeLimitSeconds ?? 0 }) }
    case "cancelled":
      return { tone: "neutral", text: m.solve.cancelled }
    case "invalid":
      return { tone: "error", text: m.solve.invalid, detail: outcome.error }
    case "crashed":
      return { tone: "error", text: m.solve.crashed, detail: outcome.error }
  }
}
