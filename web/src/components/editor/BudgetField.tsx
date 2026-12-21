import { WholeNumberInput } from "@/components/editor/WholeNumberInput"
import { Label } from "@/components/ui/label"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { ProblemAction } from "@/state/problemReducer"

type BudgetFieldProps = { problem: Problem; dispatch: (action: ProblemAction) => void }

export function BudgetField({ problem, dispatch }: BudgetFieldProps) {
  const { m, number } = useI18n()
  const total = problem.services.reduce((sum, service) => sum + service.cost, 0)
  return (
    <div className="grid grid-cols-[7rem_1fr] items-center gap-x-3 gap-y-1">
      <Label htmlFor="budget">{m.editor.budget}</Label>
      <WholeNumberInput
        id="budget"
        value={problem.budget}
        onCommit={(budget) => dispatch({ type: "setBudget", budget })}
        aria-describedby="budget-help"
        className="max-w-36"
      />
      <p id="budget-help" className="col-start-2 text-xs text-muted-foreground">
        {format(m.editor.budgetHelp, { total: number(total) })}
      </p>
    </div>
  )
}
