import { BinaryIcon, ListChecksIcon, NetworkIcon, PencilRulerIcon, PlayIcon } from "lucide-react"
import { lazy, Suspense, useMemo, useState } from "react"

import { AppHeader } from "@/components/layout/AppHeader"
import type { Comparison } from "@/components/compare/comparison"
import { CompareTab } from "@/components/tabs/CompareTab"
import { ProblemTab } from "@/components/tabs/ProblemTab"
import { SolveTab } from "@/components/tabs/SolveTab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { problemToText } from "@/domain/problemJson"
import { useI18n } from "@/i18n/I18nProvider"
import type { RunRecord } from "@/solver/SolverProvider"
import { DEFAULT_SOLVE_SETTINGS } from "@/state/solveSettings"
import { useProblem } from "@/state/useProblem"
import type { TabId } from "@/routing/tabRoute"
import { useTabRoute } from "@/routing/useTabRoute"

const GraphTab = lazy(() => import("@/components/tabs/GraphTab").then((module) => ({ default: module.GraphTab })))
const TreeTab = lazy(() => import("@/components/tabs/TreeTab").then((module) => ({ default: module.TreeTab })))

const TABS: { id: TabId; icon: typeof PencilRulerIcon }[] = [
  { id: "problem", icon: PencilRulerIcon },
  { id: "graph", icon: NetworkIcon },
  { id: "solve", icon: PlayIcon },
  { id: "compare", icon: ListChecksIcon },
  { id: "tree", icon: BinaryIcon },
]

export function AppShell() {
  const { m } = useI18n()
  const { problem, dispatch } = useProblem()
  const { tab, openTab } = useTabRoute()
  const problemText = useMemo(() => problemToText(problem), [problem])
  const [settings, setSettings] = useState(DEFAULT_SOLVE_SETTINGS)
  const [lastRun, setLastRun] = useState<RunRecord | null>(null)
  const [comparison, setComparison] = useState<Comparison>({})
  const [treeRun, setTreeRun] = useState<RunRecord | null>(null)

  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        {m.app.skipToContent}
      </a>
      <AppHeader />
      <main id="main" className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold sm:text-3xl">{m.app.title}</h1>
          <p className="mt-1 max-w-2xl text-pretty text-muted-foreground">{m.app.subtitle}</p>
        </div>
        <Tabs value={tab} onValueChange={(value) => openTab(value as TabId)}>
          <div className="-mx-4 overflow-x-auto overflow-y-hidden px-4 pb-1.5 [scrollbar-width:none] sm:mx-0 sm:px-0">
            <TabsList variant="line" className="w-max">
              {TABS.map(({ id, icon: Icon }) => (
                <TabsTrigger key={id} value={id} className="px-2.5">
                  <Icon aria-hidden />
                  {m.tabs[id]}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value="problem" className="pt-4">
            <ProblemTab problem={problem} dispatch={dispatch} />
          </TabsContent>
          <TabsContent value="graph" className="pt-4">
            <Suspense fallback={<TabFallback />}>
              <GraphTab problem={problem} problemText={problemText} lastRun={lastRun} />
            </Suspense>
          </TabsContent>
          <TabsContent value="solve" className="pt-4">
            <SolveTab problem={problem} problemText={problemText} settings={settings} onSettingsChange={setSettings} lastRun={lastRun} onRun={setLastRun} />
          </TabsContent>
          <TabsContent value="compare" className="pt-4">
            <CompareTab problem={problem} problemText={problemText} timeLimitSeconds={settings.timeLimitSeconds} comparison={comparison} onComparisonChange={setComparison} />
          </TabsContent>
          <TabsContent value="tree" className="pt-4">
            <Suspense fallback={<TabFallback />}>
              <TreeTab problem={problem} problemText={problemText} treeRun={treeRun} onTreeRun={setTreeRun} timeLimitSeconds={settings.timeLimitSeconds} />
            </Suspense>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

function TabFallback() {
  return <div aria-busy className="h-96 animate-pulse rounded-xl bg-muted" />
}
