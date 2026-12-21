import { BudgetCard } from "@/components/editor/BudgetCard"
import { ClausesCard } from "@/components/editor/ClausesCard"
import { LoadCard } from "@/components/editor/LoadCard"
import { ServicesCard } from "@/components/editor/ServicesCard"
import type { Problem } from "@/domain/problem"
import type { ProblemAction } from "@/state/problemReducer"

type ProblemTabProps = { problem: Problem; dispatch: (action: ProblemAction) => void }

export function ProblemTab({ problem, dispatch }: ProblemTabProps) {
  const load = (next: Problem) => dispatch({ type: "replace", problem: next })
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
      <div className="grid gap-4">
        <LoadCard problem={problem} onLoad={load} />
        <BudgetCard problem={problem} dispatch={dispatch} />
        <ServicesCard problem={problem} dispatch={dispatch} />
      </div>
      <div className="grid gap-4">
        <ClausesCard kind="rules" problem={problem} dispatch={dispatch} />
        <ClausesCard kind="wishes" problem={problem} dispatch={dispatch} />
      </div>
    </div>
  )
}
