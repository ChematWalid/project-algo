import { useState } from "react"

import { EmptyState } from "@/components/common/EmptyState"
import { SectionCard } from "@/components/common/SectionCard"
import { TreeBuildControls } from "@/components/tree/TreeBuildControls"
import { TreeResult } from "@/components/tree/TreeResult"
import { MAX_DRAWN_TREE_SERVICES, type AlgorithmId } from "@/domain/algorithms"
import type { Problem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import { useSolver, type RunRecord } from "@/solver/SolverProvider"

type TreeTabProps = {
  problem: Problem
  problemText: string
  treeRun: RunRecord | null
  onTreeRun: (record: RunRecord) => void
  timeLimitSeconds: number
}

export function TreeTab({ problem, problemText, treeRun, onTreeRun, timeLimitSeconds }: TreeTabProps) {
  const { m } = useI18n()
  const { busy, run } = useSolver()
  const [algorithm, setAlgorithm] = useState<AlgorithmId>("bnb")
  const count = problem.services.length
  const tooLarge = count > MAX_DRAWN_TREE_SERVICES
  const build = async () => onTreeRun(await run({ algorithm, problemText, withTree: true, timeLimitSeconds }))

  return (
    <SectionCard title={m.tree.title} description={m.tree.description}>
      <div className="grid gap-4">
        <TreeBuildControls algorithm={algorithm} onAlgorithmChange={setAlgorithm} busy={busy} disabled={tooLarge || count === 0} onBuild={() => void build()} />
        {count === 0 && <EmptyState>{m.tree.noServices}</EmptyState>}
        {tooLarge && <EmptyState>{format(m.tree.tooLarge, { max: MAX_DRAWN_TREE_SERVICES, count })}</EmptyState>}
        {treeRun && <TreeResult record={treeRun} stale={treeRun.problemText !== problemText} />}
      </div>
    </SectionCard>
  )
}
