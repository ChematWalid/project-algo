import { SectionCard } from "@/components/common/SectionCard"
import { WholeNumberInput } from "@/components/editor/WholeNumberInput"
import { Label } from "@/components/ui/label"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { ProblemAction } from "@/state/problemReducer"

type BudgetCardProps = { problem: Problem; dispatch: (action: ProblemAction) => void }

export function BudgetCard({ problem, dispatch }: BudgetCardProps) {
  const { m } = useI18n()
  const totalCost = problem.services.reduce((sum, service) => sum + service.cost, 0)
  const summary = format(m.editor.summaryCount, {
    services: problem.services.length,
    rules: problem.rules.length,
    wishes: problem.wishes.length,
  })
  return (
    <SectionCard title={m.editor.budget} description={summary}>
      <div className="grid gap-2">
        <Label htmlFor="budget">{m.editor.budget}</Label>
        <WholeNumberInput
          id="budget"
          value={problem.budget}
          onCommit={(budget) => dispatch({ type: "setBudget", budget })}
          aria-describedby="budget-help"
          className="max-w-48"
        />
        <p id="budget-help" className="text-xs text-muted-foreground">
          {m.editor.budgetHelp} <span className="font-mono tabular-nums">Σ = {totalCost}</span>
        </p>
      </div>
    </SectionCard>
  )
}
