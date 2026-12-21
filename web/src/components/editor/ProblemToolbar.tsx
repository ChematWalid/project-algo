import { ArrowRightIcon } from "lucide-react"

import { LoadActions } from "@/components/editor/LoadActions"
import { Button } from "@/components/ui/button"
import type { Problem } from "@/domain/problem"
import { groupRules } from "@/domain/ruleGroups"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

type ProblemToolbarProps = { problem: Problem; onLoad: (problem: Problem) => void; onFile: (file: File) => void; onSolve: () => void }

export function ProblemToolbar({ problem, onLoad, onFile, onSolve }: ProblemToolbarProps) {
  const { m, number } = useI18n()
  const summary = format(m.editor.summaryCount, {
    services: number(problem.services.length),
    rules: number(groupRules(problem.rules).length),
    wishes: number(problem.wishes.length),
    budget: number(problem.budget),
  })
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-xl border border-border bg-card p-2 ps-4 shadow-card">
      <p className="font-mono text-xs text-muted-foreground tabular-nums">{summary}</p>
      <div className="flex flex-wrap items-center gap-2">
        <LoadActions problem={problem} onLoad={onLoad} onFile={onFile} />
        <Button onClick={onSolve} disabled={problem.services.length === 0}>
          {m.editor.solveCta}
          <ArrowRightIcon aria-hidden />
        </Button>
      </div>
    </div>
  )
}
