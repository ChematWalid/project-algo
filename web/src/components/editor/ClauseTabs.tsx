import { AddClauseButton } from "@/components/editor/AddClauseButton"
import { ClauseList } from "@/components/editor/ClauseList"
import { InputModeToggle } from "@/components/editor/InputModeToggle"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ClauseInputMode, ClauseKind, Problem } from "@/domain/problem"
import { groupRules } from "@/domain/ruleGroups"
import { useI18n } from "@/i18n/I18nProvider"
import { useSavedChoice } from "@/lib/useSavedChoice"
import type { ProblemAction } from "@/state/problemReducer"

const KINDS: ClauseKind[] = ["rules", "wishes"]
const MODES: ClauseInputMode[] = ["pickers", "formula"]

type ClauseTabsProps = { problem: Problem; dispatch: (action: ProblemAction) => void }

export function ClauseTabs({ problem, dispatch }: ClauseTabsProps) {
  const { m, number } = useI18n()
  const [kind, chooseKind] = useSavedChoice("rsd-clause-tab", KINDS, "rules")
  const [mode, chooseMode] = useSavedChoice("rsd-clause-input", MODES, "pickers")
  const count = (shown: ClauseKind) => (shown === "rules" ? groupRules(problem.rules) : problem.wishes).length
  const label = (shown: ClauseKind) => (shown === "rules" ? m.editor.rules : m.editor.wishes)

  return (
    <Card>
      <Tabs value={kind} onValueChange={(value) => chooseKind(value as ClauseKind)} className="gap-6">
        <CardHeader>
          <h2 className="sr-only">{m.editor.clauses}</h2>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList aria-label={m.editor.clauses} activateOnFocus>
              {KINDS.map((shown) => (
                <TabsTrigger key={shown} value={shown} className="px-3">
                  {label(shown)}
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">{number(count(shown))}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="flex flex-wrap items-center gap-2">
              <InputModeToggle mode={mode} onChange={chooseMode} />
              {count(kind) > 0 && <AddClauseButton kind={kind} disabled={problem.services.length === 0} onAdd={() => dispatch({ type: "addClause", kind })} />}
            </div>
          </div>
          <CardDescription className="text-pretty">{kind === "rules" ? m.editor.rulesDescription : m.editor.wishesDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          {KINDS.map((shown) => (
            <TabsContent key={shown} value={shown}>
              <ClauseList kind={shown} mode={mode} problem={problem} dispatch={dispatch} />
            </TabsContent>
          ))}
        </CardContent>
      </Tabs>
    </Card>
  )
}
