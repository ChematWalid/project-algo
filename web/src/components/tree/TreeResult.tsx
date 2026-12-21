import { StatusBanner } from "@/components/solve/StatusBanner"
import { runStatus } from "@/components/solve/runStatus"
import { SearchTreeView } from "@/components/tree/SearchTreeView"
import { problemFromText } from "@/domain/problemJson"
import { useI18n } from "@/i18n/I18nProvider"
import type { RunRecord } from "@/solver/SolverProvider"

function namesAndBudget(record: RunRecord) {
  const parsed = problemFromText(record.problemText)
  if (!parsed.ok) return { names: [], budget: 0 }
  return { names: parsed.problem.services.map((service) => service.name), budget: parsed.problem.budget }
}

export function TreeResult({ record, stale }: { record: RunRecord; stale: boolean }) {
  const { m } = useI18n()
  const answer = record.outcome.status === "done" ? record.outcome.answer : null
  const { names, budget } = namesAndBudget(record)
  return (
    <>
      {stale && <p className="text-sm text-muted-foreground">{m.solve.stale}</p>}
      {!answer && <StatusBanner status={runStatus(m, record)} />}
      {answer && answer.tree.length > 0 && (
        <SearchTreeView key={`${record.algorithm}:${record.problemText}`} tree={answer.tree} serviceNames={names} budget={budget} />
      )}
    </>
  )
}
