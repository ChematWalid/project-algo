import { EmptyState } from "@/components/common/EmptyState"
import { AddClauseButton } from "@/components/editor/AddClauseButton"
import { ClauseRow } from "@/components/editor/ClauseRow"
import { ShowMoreButton } from "@/components/editor/ShowMoreButton"
import { useVisibleCount } from "@/components/editor/useVisibleCount"
import type { ClauseInputMode, ClauseKind, Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import type { ProblemAction } from "@/state/problemReducer"

type ClauseListProps = { kind: ClauseKind; mode: ClauseInputMode; problem: Problem; dispatch: (action: ProblemAction) => void }

export function ClauseList({ kind, mode, problem, dispatch }: ClauseListProps) {
  const { m } = useI18n()
  const clauses = kind === "rules" ? problem.rules : problem.wishes
  const { shown, hidden, showMore } = useVisibleCount(clauses.length)
  const serviceNames = problem.services.map((service) => service.name)

  if (clauses.length === 0) {
    return (
      <EmptyState action={<AddClauseButton kind={kind} disabled={serviceNames.length === 0} onAdd={() => dispatch({ type: "addClause", kind })} />}>
        {kind === "rules" ? m.editor.noRules : m.editor.noWishes}
      </EmptyState>
    )
  }
  return (
    <>
      <ul className="divide-y divide-border">
        {clauses.slice(0, shown).map((clause, index) => (
          <ClauseRow key={clause.id} kind={kind} clause={clause} number={index + 1} serviceNames={serviceNames} mode={mode} dispatch={dispatch} />
        ))}
      </ul>
      <ShowMoreButton hidden={hidden} onClick={showMore} />
    </>
  )
}
