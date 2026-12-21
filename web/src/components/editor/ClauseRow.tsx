import { Trash2Icon } from "lucide-react"

import { ServicePicker } from "@/components/editor/ServicePicker"
import { WholeNumberInput } from "@/components/editor/WholeNumberInput"
import { Button } from "@/components/ui/button"
import type { ClauseItem, ClauseKind, WishItem } from "@/domain/problem"
import { describeClause } from "@/i18n/describeClause"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { ProblemAction } from "@/state/problemReducer"

type ClauseRowProps = {
  kind: ClauseKind
  clause: ClauseItem | WishItem
  number: number
  serviceNames: string[]
  dispatch: (action: ProblemAction) => void
}

const SIDE_LABEL = "text-end text-xs font-medium text-muted-foreground uppercase sm:text-start"

function isWish(clause: ClauseItem | WishItem): clause is WishItem {
  return "points" in clause
}

export function ClauseRow({ kind, clause, number, serviceNames, dispatch }: ClauseRowProps) {
  const { m } = useI18n()
  const update = (changes: Partial<WishItem>) => dispatch({ type: "updateClause", kind, clause: { ...clause, ...changes } })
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
      <div className={`grid items-center gap-x-2 gap-y-2 ${isWish(clause) ? "grid-cols-[3.25rem_1fr] sm:grid-cols-[2.5rem_1fr_2.5rem_1fr_5.5rem]" : "grid-cols-[3.25rem_1fr] sm:grid-cols-[2.5rem_1fr_2.5rem_1fr]"}`}>
        <span className={SIDE_LABEL} aria-hidden>{m.editor.ifShort}</span>
        <ServicePicker
          label={`${m.editor.ifLabel} · #${number}`}
          names={serviceNames}
          selected={clause.ifNames}
          joiner={m.clause.and}
          emptyText={m.editor.ifEmpty}
          onChange={(ifNames) => update({ ifNames })}
        />
        <span className={SIDE_LABEL} aria-hidden>{m.editor.thenShort}</span>
        <ServicePicker
          label={`${m.editor.thenLabel} · #${number}`}
          names={serviceNames}
          selected={clause.thenNames}
          joiner={m.clause.or}
          emptyText={m.editor.thenEmpty}
          onChange={(thenNames) => update({ thenNames })}
        />
        {isWish(clause) && (
          <>
            <span className={`${SIDE_LABEL} sm:hidden`} aria-hidden>{m.editor.points}</span>
            <WholeNumberInput value={clause.points} aria-label={`${m.editor.points} · #${number}`} onCommit={(points) => update({ points })} className="font-mono" />
          </>
        )}
      </div>
    </li>
  )
}
