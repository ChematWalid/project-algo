import { Handle, Position, type NodeProps } from "@xyflow/react"

import type { ServiceNodeType } from "@/components/graph/graphTypes"
import { cn } from "@/lib/utils"

export function ServiceNode({ data }: NodeProps<ServiceNodeType>) {
  return (
    <div
      className={cn(
        "flex h-[60px] w-[152px] flex-col justify-center rounded-lg border bg-card px-3 shadow-card",
        data.enabled === true && "border-selected bg-selected-soft",
        data.enabled === false && "opacity-60",
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-1 !border-0 !bg-transparent" />
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-semibold">{data.name}</span>
        {data.wantedPoints > 0 && <span className="rounded bg-muted px-1 font-mono text-[0.7rem] tabular-nums">+{data.wantedPoints}</span>}
      </div>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{data.cost}</span>
      <Handle type="source" position={Position.Right} className="!size-1 !border-0 !bg-transparent" />
    </div>
  )
}
