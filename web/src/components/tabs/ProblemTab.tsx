import { ClausesCard } from "@/components/editor/ClausesCard"
import { ProblemToolbar } from "@/components/editor/ProblemToolbar"
import { ServicesCard } from "@/components/editor/ServicesCard"
import { useJsonDrop } from "@/components/editor/useJsonDrop"
import { useJsonFileLoader } from "@/components/editor/useJsonFileLoader"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"
import type { ProblemAction } from "@/state/problemReducer"

type ProblemTabProps = { problem: Problem; dispatch: (action: ProblemAction) => void; onSolve: () => void }

export function ProblemTab({ problem, dispatch, onSolve }: ProblemTabProps) {
  const { m } = useI18n()
  const load = (next: Problem) => dispatch({ type: "replace", problem: next })
  const loadFile = useJsonFileLoader(load)
  const drop = useJsonDrop((file) => void loadFile(file))

  return (
    <div {...drop.handlers} className={cn("relative grid gap-6 rounded-xl", drop.dragging && "ring-2 ring-selected ring-offset-4 ring-offset-background")}>
      <ProblemToolbar problem={problem} onLoad={load} onFile={(file) => void loadFile(file)} onSolve={onSolve} />
      <p className="sr-only" aria-live="polite">{drop.dragging ? m.load.dropHere : ""}</p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <ServicesCard problem={problem} dispatch={dispatch} />
        <div className="grid gap-6">
          <ClausesCard kind="rules" problem={problem} dispatch={dispatch} />
          <ClausesCard kind="wishes" problem={problem} dispatch={dispatch} />
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">{m.load.dropHint}</p>
    </div>
  )
}
