import { LoaderCircleIcon } from "lucide-react"

import { EmptyState } from "@/components/common/EmptyState"
import { SectionCard } from "@/components/common/SectionCard"
import { AnswerDetails } from "@/components/solve/AnswerDetails"
import { SolveControls } from "@/components/solve/SolveControls"
import { StatusBanner } from "@/components/solve/StatusBanner"
import { runStatus } from "@/components/solve/runStatus"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { useSolver, type RunRecord } from "@/solver/SolverProvider"
import type { SolveSettings } from "@/state/solveSettings"

type SolveTabProps = {
  problem: Problem
  problemText: string
  settings: SolveSettings
  onSettingsChange: (settings: SolveSettings) => void
  lastRun: RunRecord | null
  onRun: (record: RunRecord) => void
}

export function SolveTab({ problem, problemText, settings, onSettingsChange, lastRun, onRun }: SolveTabProps) {
  const { m } = useI18n()
  const { busy, run, stop } = useSolver()
  const solve = async () => {
    onRun(await run({ algorithm: settings.algorithm, problemText, withTree: false, timeLimitSeconds: settings.timeLimitSeconds }))
  }

  return (
    <div className="grid gap-4">
      <SectionCard title={m.tabs.solve}>
        <SolveControls
          settings={settings}
          onSettingsChange={onSettingsChange}
          serviceCount={problem.services.length}
          busy={busy}
          onRun={() => void solve()}
          onStop={stop}
        />
      </SectionCard>
      <section aria-live="polite" aria-busy={busy}>
        {busy && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircleIcon aria-hidden className="size-4 animate-spin" />
            {m.solve.running}
          </p>
        )}
        {!busy && !lastRun && <EmptyState>{m.solve.idle}</EmptyState>}
        {!busy && lastRun && <RunCard record={lastRun} problem={problem} stale={lastRun.problemText !== problemText} />}
      </section>
    </div>
  )
}

function RunCard({ record, problem, stale }: { record: RunRecord; problem: Problem; stale: boolean }) {
  const { m } = useI18n()
  return (
    <SectionCard title={m.algorithms[record.algorithm].name} description={stale ? m.solve.stale : undefined}>
      <div className="grid gap-4">
        <StatusBanner status={runStatus(m, record)} />
        {record.outcome.status === "done" && <AnswerDetails algorithm={record.algorithm} answer={record.outcome.answer} budget={problem.budget} />}
      </div>
    </SectionCard>
  )
}
