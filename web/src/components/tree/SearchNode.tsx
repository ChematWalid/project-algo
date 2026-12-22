import { Handle, Position, type NodeProps } from "@xyflow/react"

import { OUTCOME_CLASSES, OUTCOME_ICONS } from "@/components/tree/outcomeStyle"
import type { SearchNodeType } from "@/components/tree/treeTypes"
import { cn } from "@/lib/utils"

export function SearchNode({ data }: NodeProps<SearchNodeType>) {
  const Icon = OUTCOME_ICONS[data.outcome]
  return (
    <div
      title={data.outcomeLabel}
      className={cn(
        "flex h-[76px] w-[156px] flex-col justify-center rounded-lg border px-2.5 shadow-card",
        OUTCOME_CLASSES[data.outcome],
        data.current && "ring-3 ring-foreground ring-offset-3 ring-offset-background",
      )}
    >
      <Handle type="target" position={Position.Top} className="!size-1 !border-0 !bg-transparent" />
      <div className="flex items-center gap-1.5">
        <Icon aria-hidden className="size-3.5 shrink-0" />
        <span className="truncate text-xs font-semibold">{data.title}</span>
      </div>
      <span className="mt-1 truncate font-mono text-[0.7rem] tabular-nums">
        <span className="font-semibold">{data.points}</span>
        <span className="opacity-80"> · {data.ceiling}</span>
      </span>
      <span className="truncate font-mono text-[0.7rem] tabular-nums opacity-80">{data.cost}</span>
      <span className="sr-only">{data.outcomeLabel}</span>
      <Handle type="source" position={Position.Bottom} className="!size-1 !border-0 !bg-transparent" />
    </div>
  )
}
