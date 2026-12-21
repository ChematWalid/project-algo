import { PlusIcon } from "lucide-react"

import { EmptyState } from "@/components/common/EmptyState"
import { SectionCard } from "@/components/common/SectionCard"
import { ClauseRow } from "@/components/editor/ClauseRow"
import { ShowMoreButton } from "@/components/editor/ShowMoreButton"
import { useVisibleCount } from "@/components/editor/useVisibleCount"
import { Button } from "@/components/ui/button"
import type { ClauseKind, Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import type { ProblemAction } from "@/state/problemReducer"

type ClausesCardProps = { kind: ClauseKind; problem: Problem; dispatch: (action: ProblemAction) => void }

export function ClausesCard({ kind, problem, dispatch }: ClausesCardProps) {
  const { m } = useI18n()
  const clauses = kind === "rules" ? problem.rules : problem.wishes
  const { shown, hidden, showMore } = useVisibleCount(clauses.length)
  const serviceNames = problem.services.map((service) => service.name)
  const isRules = kind === "rules"
  const addButton = (
    <Button variant="outline" size="sm" disabled={serviceNames.length === 0} onClick={() => dispatch({ type: "addClause", kind })}>
      <PlusIcon aria-hidden />
      {isRules ? m.editor.addRule : m.editor.addWish}
    </Button>
  )

  return (
    <SectionCard
      title={isRules ? m.editor.rules : m.editor.wishes}
      description={isRules ? m.editor.rulesDescription : m.editor.wishesDescription}
      action={clauses.length > 0 && addButton}
    >
      {clauses.length === 0 ? (
        <EmptyState action={addButton}>{isRules ? m.editor.noRules : m.editor.noWishes}</EmptyState>
      ) : (
        <>
          <div className={`grid gap-2 text-xs font-medium text-muted-foreground ${isRules ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-[1fr_1fr_6rem]"}`} aria-hidden>
            <span>{m.editor.ifLabel}</span>
            <span>{m.editor.thenLabel}</span>
            {!isRules && <span className="max-sm:hidden">{m.editor.points}</span>}
          </div>
          <ul className="divide-y divide-border">
            {clauses.slice(0, shown).map((clause, index) => (
              <ClauseRow key={clause.id} kind={kind} clause={clause} number={index + 1} serviceNames={serviceNames} dispatch={dispatch} />
            ))}
          </ul>
          <ShowMoreButton hidden={hidden} onClick={showMore} />
        </>
      )}
    </SectionCard>
  )
}
