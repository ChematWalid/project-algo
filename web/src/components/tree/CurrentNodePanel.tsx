import { bestUpTo, depthOf } from "@/components/tree/treeModel"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { TreeNodeData } from "@/solver/solverTypes"

type CurrentNodePanelProps = { tree: TreeNodeData[]; step: number; title: string; budget: number }

export function CurrentNodePanel({ tree, step, title, budget }: CurrentNodePanelProps) {
  const { m, number } = useI18n()
  const node = tree[step - 1]
  const best = bestUpTo(tree, step)
  const explanation = format(m.tree.explain[node.outcome], {
    cost: number(node.cost),
    points: number(node.points),
    ceiling: number(node.ceiling),
    budget: number(budget),
    best: number(node.outcome === "best" ? node.ceiling : node.best),
  })
  return (
    <dl className="grid gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm sm:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{m.tree.current}</dt>
        <dd className="mt-0.5 font-medium">
          {title} <span className="font-mono text-xs text-muted-foreground">· {format(m.tree.depth, { value: depthOf(tree, step - 1) })}</span>
        </dd>
        <dd className="mt-1 text-pretty text-muted-foreground">{explanation}</dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">{m.tree.bestSoFar}</dt>
        {best === null ? (
          <dd className="mt-0.5 text-muted-foreground">{m.tree.noBestYet}</dd>
        ) : (
          <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums">{number(best)}</dd>
        )}
      </div>
    </dl>
  )
}
