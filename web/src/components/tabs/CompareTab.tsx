import { ListChecksIcon, SquareIcon } from "lucide-react"

import { EmptyState } from "@/components/common/EmptyState"
import { SectionCard } from "@/components/common/SectionCard"
import { ComparisonTable } from "@/components/compare/ComparisonTable"
import type { Comparison } from "@/components/compare/comparison"
import { Button } from "@/components/ui/button"
import { ALGORITHMS, canRun } from "@/domain/algorithms"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { useSolver } from "@/solver/SolverProvider"

type CompareTabProps = {
  problem: Problem
  problemText: string
  timeLimitSeconds: number
  comparison: Comparison
  onComparisonChange: (update: (current: Comparison) => Comparison) => void
}

export function CompareTab({ problem, problemText, timeLimitSeconds, comparison, onComparisonChange }: CompareTabProps) {
  const { m } = useI18n()
  const { busy, run, stop } = useSolver()
  const serviceCount = problem.services.length
  const hasRuns = Object.keys(comparison).length > 0
  const stale = Object.values(comparison).some((record) => record && record.problemText !== problemText)

  const runAll = async () => {
    onComparisonChange(() => ({}))
    for (const info of ALGORITHMS) {
      if (!canRun(info.id, serviceCount)) continue
      const record = await run({ algorithm: info.id, problemText, withTree: false, timeLimitSeconds })
      onComparisonChange((current) => ({ ...current, [info.id]: record }))
      if (record.outcome.status === "cancelled" || record.outcome.status === "invalid") break
    }
  }

  const action = busy ? (
    <Button variant="outline" onClick={stop}>
      <SquareIcon aria-hidden />
      {m.solve.stop}
    </Button>
  ) : (
    <Button onClick={() => void runAll()} disabled={serviceCount === 0}>
      <ListChecksIcon aria-hidden />
      {m.compare.runAll}
    </Button>
  )

  return (
    <SectionCard title={m.compare.title} description={m.compare.description} action={action}>
      {!hasRuns && !busy ? (
        <EmptyState>{m.compare.empty}</EmptyState>
      ) : (
        <div aria-busy={busy} className="grid gap-3">
          {stale && !busy && <p className="text-sm text-muted-foreground">{m.solve.stale}</p>}
          <ComparisonTable comparison={comparison} serviceCount={serviceCount} />
        </div>
      )}
    </SectionCard>
  )
}
