import { useMemo, useRef } from "react"

import { FlowCanvas } from "@/components/graph/FlowCanvas"
import { FollowNode } from "@/components/tree/FollowNode"
import { CurrentNodePanel } from "@/components/tree/CurrentNodePanel"
import { PlaybackControls } from "@/components/tree/PlaybackControls"
import { SearchNode } from "@/components/tree/SearchNode"
import { TreeLegend } from "@/components/tree/TreeLegend"
import { buildSearchTree, visibleUpTo } from "@/components/tree/buildSearchTree"
import { usePlayback } from "@/components/tree/usePlayback"
import { usePlaybackKeys } from "@/components/tree/usePlaybackKeys"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import type { TreeNodeData } from "@/solver/solverTypes"

const NODE_TYPES = { search: SearchNode }

type SearchTreeViewProps = { tree: TreeNodeData[]; serviceNames: string[]; budget: number }

export function SearchTreeView({ tree, serviceNames, budget }: SearchTreeViewProps) {
  const { m, number } = useI18n()
  const playback = usePlayback(tree.length)
  const titleOf = useMemo(
    () => (node: TreeNodeData) =>
      node.service < 0 ? m.tree.start : format(node.enabled ? m.tree.on : m.tree.off, { name: serviceNames[node.service] ?? "?" }),
    [m, serviceNames],
  )
  const laidOut = useMemo(
    () =>
      buildSearchTree(tree, {
        title: titleOf,
        cost: (value) => format(m.tree.nodeCost, { value: number(value) }),
        points: (value) => format(m.tree.nodePoints, { value: number(value) }),
        ceiling: (value) => format(m.tree.nodeCeiling, { value: number(value) }),
        outcome: (outcome) => m.tree.outcome[outcome],
      }),
    [tree, titleOf, m, number],
  )
  const visible = useMemo(() => visibleUpTo(laidOut, playback.step), [laidOut, playback.step])
  const current = laidOut.nodes[playback.step - 1]
  const center = useMemo(
    () => (current ? { x: current.position.x + (current.width ?? 0) / 2, y: current.position.y + (current.height ?? 0) / 2 } : null),
    [current],
  )

  const region = useRef<HTMLDivElement>(null)
  usePlaybackKeys(region, playback)

  return (
    <div ref={region} role="group" aria-label={m.tree.title} aria-keyshortcuts="ArrowLeft ArrowRight Home End Space" className="grid gap-3">
      <PlaybackControls playback={playback} total={tree.length} />
      <CurrentNodePanel tree={tree} step={playback.step} title={titleOf(tree[playback.step - 1])} budget={budget} />
      <FlowCanvas nodes={visible.nodes} edges={visible.edges} nodeTypes={NODE_TYPES} label={m.tree.title} className="h-[26rem] overflow-hidden sm:h-[36rem] rounded-lg border border-border" arrowsMoveNodes={false} hint={m.tree.keys}>
        <FollowNode center={center} />
      </FlowCanvas>
      <TreeLegend />
    </div>
  )
}
