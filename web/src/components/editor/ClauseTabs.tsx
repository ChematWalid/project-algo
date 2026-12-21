import { useState } from "react"

import { AddClauseButton } from "@/components/editor/AddClauseButton"
import { ClauseList } from "@/components/editor/ClauseList"
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ClauseKind, Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { readSaved, save } from "@/lib/storage"
import type { ProblemAction } from "@/state/problemReducer"

const SAVED_KIND = "rsd-clause-tab"
const KINDS: ClauseKind[] = ["rules", "wishes"]

type ClauseTabsProps = { problem: Problem; dispatch: (action: ProblemAction) => void }

export function ClauseTabs({ problem, dispatch }: ClauseTabsProps) {
  const { m, number } = useI18n()
  const [kind, setKind] = useState<ClauseKind>(() => (readSaved(SAVED_KIND) === "wishes" ? "wishes" : "rules"))
  const choose = (next: ClauseKind) => {
    setKind(next)
    save(SAVED_KIND, next)
  }
  const count = (shown: ClauseKind) => (shown === "rules" ? problem.rules : problem.wishes).length
  const label = (shown: ClauseKind) => (shown === "rules" ? m.editor.rules : m.editor.wishes)

  return (
    <Card>
      <Tabs value={kind} onValueChange={(value) => choose(value as ClauseKind)} className="gap-6">
        <CardHeader>
          <h2 className="sr-only">{m.editor.clauses}</h2>
          <TabsList aria-label={m.editor.clauses} activateOnFocus>
            {KINDS.map((shown) => (
              <TabsTrigger key={shown} value={shown} className="px-3">
                {label(shown)}
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{number(count(shown))}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          <CardDescription className="text-pretty">{kind === "rules" ? m.editor.rulesDescription : m.editor.wishesDescription}</CardDescription>
          {count(kind) > 0 && (
            <CardAction>
              <AddClauseButton kind={kind} disabled={problem.services.length === 0} onAdd={() => dispatch({ type: "addClause", kind })} />
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {KINDS.map((shown) => (
            <TabsContent key={shown} value={shown}>
              <ClauseList kind={shown} problem={problem} dispatch={dispatch} />
            </TabsContent>
          ))}
        </CardContent>
      </Tabs>
    </Card>
  )
}
