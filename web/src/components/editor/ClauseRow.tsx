import { Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { ClausePickers, SIDE_LABEL } from "@/components/editor/ClausePickers"
import { FormulaInput } from "@/components/editor/FormulaInput"
import { WishPointsInput } from "@/components/editor/WishPointsInput"
import { Button } from "@/components/ui/button"
import type { ClauseSides } from "@/domain/clauseFormula"
import type { ClauseInputMode, ClauseItem, ClauseKind, WishItem } from "@/domain/problem"
import { describeClause } from "@/i18n/describeClause"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { ProblemAction } from "@/state/problemReducer"

type ClauseRowProps = {
  kind: ClauseKind
  clause: ClauseItem | WishItem
  number: number
  serviceNames: string[]
  mode: ClauseInputMode
  dispatch: (action: ProblemAction) => void
}

function isWish(clause: ClauseItem | WishItem): clause is WishItem {
  return "points" in clause
}

export function ClauseRow({ kind, clause, number, serviceNames, mode, dispatch }: ClauseRowProps) {
  const { m } = useI18n()
  const update = (changes: Partial<WishItem>) => dispatch({ type: "updateClause", kind, clause: { ...clause, ...changes } })
  const splitRule = (parts: ClauseSides[]) => {
    dispatch({ type: "splitRule", id: clause.id, parts })
    toast.success(format(m.formula.splitDone, { count: parts.length }))
  }
  const removeLabel = format(kind === "rules" ? m.editor.removeRule : m.editor.removeWish, { number })

  return (
    <li className="grid gap-2 py-3">
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-muted-foreground tabular-nums">#{number}</span>
        <p className="min-w-0 flex-1 truncate text-sm font-medium" title={describeClause(m, clause)}>
          {describeClause(m, clause)}
        </p>
        <Button variant="ghost" size="icon-sm" aria-label={removeLabel} onClick={() => dispatch({ type: "removeClause", kind, id: clause.id })}>
          <Trash2Icon aria-hidden />
        </Button>
      </div>
      {mode === "formula" ? (
        <div className={`grid items-start gap-2 ${isWish(clause) ? "grid-cols-[1fr_4.5rem] sm:grid-cols-[1fr_5.5rem]" : ""}`}>
          <FormulaInput
            clause={clause}
            serviceNames={serviceNames}
            canSplit={kind === "rules"}
            label={`${m.formula.label} · #${number}`}
            onChange={(sides) => update(sides)}
            onSplit={splitRule}
          />
          {isWish(clause) && <WishPointsInput points={clause.points} number={number} onChange={(points) => update({ points })} />}
        </div>
      ) : (
        <div className={`grid items-center gap-x-2 gap-y-2 ${isWish(clause) ? "grid-cols-[3.25rem_1fr] sm:grid-cols-[2.5rem_1fr_2.5rem_1fr_5.5rem]" : "grid-cols-[3.25rem_1fr] sm:grid-cols-[2.5rem_1fr_2.5rem_1fr]"}`}>
          <ClausePickers clause={clause} number={number} serviceNames={serviceNames} update={update} />
          {isWish(clause) && (
            <>
              <span className={`${SIDE_LABEL} sm:hidden`} aria-hidden>{m.editor.points}</span>
              <WishPointsInput points={clause.points} number={number} onChange={(points) => update({ points })} />
            </>
          )}
        </div>
      )}
    </li>
  )
}
