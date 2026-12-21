import { Trash2Icon } from "lucide-react"

import { ClausePickers, SIDE_LABEL } from "@/components/editor/ClausePickers"
import { ClauseSentences } from "@/components/editor/ClauseSentences"
import { FormulaInput } from "@/components/editor/FormulaInput"
import { FormulaPreview } from "@/components/editor/FormulaPreview"
import { WishPointsInput } from "@/components/editor/WishPointsInput"
import { Button } from "@/components/ui/button"
import { formatFormula, type ClauseSides } from "@/domain/clauseFormula"
import type { ClauseInputMode, ClauseItem, ClauseKind, WishItem } from "@/domain/problem"
import type { RuleGroup } from "@/domain/ruleGroups"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { ProblemAction } from "@/state/problemReducer"

type ClauseRowProps = {
  kind: ClauseKind
  group: RuleGroup
  number: number
  serviceNames: string[]
  mode: ClauseInputMode
  dispatch: (action: ProblemAction) => void
}

function isWish(clause: ClauseItem): clause is WishItem {
  return "points" in clause
}

export function ClauseRow({ kind, group, number, serviceNames, mode, dispatch }: ClauseRowProps) {
  const { m } = useI18n()
  const [first] = group.clauses
  const formula = group.formula ?? formatFormula(first)
  const update = (changes: Partial<WishItem>) => dispatch({ type: "updateClause", kind, clause: { ...first, ...changes } })
  const changeFormula = (typed: string, clauses: ClauseSides[]) =>
    kind === "rules" ? dispatch({ type: "setRuleFormula", id: group.id, formula: typed, parts: clauses }) : update(clauses[0])
  const removeLabel = format(kind === "rules" ? m.editor.removeRule : m.editor.removeWish, { number })
  const points = isWish(first) && <WishPointsInput points={first.points} number={number} onChange={(value) => update({ points: value })} />

  return (
    <li className="grid gap-2 py-3">
      <div className="flex items-start gap-2">
        <span className="pt-0.5 font-mono text-xs text-muted-foreground tabular-nums">#{number}</span>
        <ClauseSentences clauses={group.clauses} />
        <Button variant="ghost" size="icon-sm" aria-label={removeLabel} onClick={() => dispatch({ type: "removeClause", kind, id: group.id })}>
          <Trash2Icon aria-hidden />
        </Button>
      </div>
      {mode === "formula" && (
        <div className={`grid items-start gap-2 ${isWish(first) ? "grid-cols-[1fr_4.5rem] sm:grid-cols-[1fr_5.5rem]" : ""}`}>
          <FormulaInput value={formula} serviceNames={serviceNames} allowsSeveralClauses={kind === "rules"} label={`${m.formula.label} · #${number}`} onChange={changeFormula} />
          {points}
        </div>
      )}
      {mode === "pickers" && group.clauses.length > 1 && <FormulaPreview formula={formula} />}
      {mode === "pickers" && group.clauses.length === 1 && (
        <div className={`grid items-center gap-x-2 gap-y-2 ${isWish(first) ? "grid-cols-[3.25rem_1fr] sm:grid-cols-[2.5rem_1fr_2.5rem_1fr_5.5rem]" : "grid-cols-[3.25rem_1fr] sm:grid-cols-[2.5rem_1fr_2.5rem_1fr]"}`}>
          <ClausePickers clause={first} number={number} serviceNames={serviceNames} update={update} />
          {isWish(first) && <span className={`${SIDE_LABEL} sm:hidden`} aria-hidden>{m.editor.points}</span>}
          {points}
        </div>
      )}
    </li>
  )
}
