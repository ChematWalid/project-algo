import { useMemo } from "react"

import { EmptyState } from "@/components/common/EmptyState"
import { SectionCard } from "@/components/common/SectionCard"
import { ClauseNode } from "@/components/graph/ClauseNode"
import { FlowCanvas } from "@/components/graph/FlowCanvas"
import { ServiceNode } from "@/components/graph/ServiceNode"
import { buildProblemGraph } from "@/components/graph/buildProblemGraph"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { RunRecord } from "@/solver/SolverProvider"

const NODE_TYPES = { service: ServiceNode, clause: ClauseNode }
const MAX_GRAPH_SERVICES = 60

type GraphTabProps = { problem: Problem; problemText: string; lastRun: RunRecord | null }

function enabledOf(lastRun: RunRecord | null, problemText: string): Set<string> | null {
  if (!lastRun || lastRun.problemText !== problemText || lastRun.outcome.status !== "done") return null
  return lastRun.outcome.answer.found ? new Set(lastRun.outcome.answer.enabled) : null
}

export function GraphTab({ problem, problemText, lastRun }: GraphTabProps) {
  const { m } = useI18n()
  const enabled = useMemo(() => enabledOf(lastRun, problemText), [lastRun, problemText])
  const count = problem.services.length
  const graph = useMemo(
    () =>
      count > MAX_GRAPH_SERVICES
        ? null
        : buildProblemGraph(problem, enabled, {
            requires: m.graph.requires,
            conflict: m.graph.conflict,
            rule: (number) => format(m.graph.rule, { number }),
            wish: (number) => format(m.graph.wish, { number }),
          }),
    [problem, enabled, m, count],
  )

  return (
    <SectionCard title={m.graph.title} description={m.graph.description}>
      {count === 0 && <EmptyState>{m.graph.empty}</EmptyState>}
      {count > MAX_GRAPH_SERVICES && <EmptyState>{format(m.graph.tooLarge, { max: MAX_GRAPH_SERVICES, count })}</EmptyState>}
      {graph && count > 0 && (
        <div className="grid gap-3">
          {enabled && lastRun && <p className="text-sm text-muted-foreground">{format(m.graph.lastAnswer, { algorithm: m.algorithms[lastRun.algorithm].name })}</p>}
          <FlowCanvas nodes={graph.nodes} edges={graph.edges} nodeTypes={NODE_TYPES} label={m.graph.title} />
        </div>
      )}
    </SectionCard>
  )
}
