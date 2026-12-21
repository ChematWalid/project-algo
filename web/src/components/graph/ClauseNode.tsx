import { Handle, Position, type NodeProps } from "@xyflow/react"

import type { ClauseNodeType } from "@/components/graph/graphTypes"
import { cn } from "@/lib/utils"

export function ClauseNode({ data }: NodeProps<ClauseNodeType>) {
  return (
    <div
      className={cn(
        "flex h-9 w-[104px] items-center justify-center gap-1 rounded-full border px-2 font-mono text-xs",
        data.kind === "rule" ? "border-foreground bg-card" : "border-dashed border-muted-foreground bg-muted",
      )}
    >
      <Handle type="target" position={Position.Left} className="!size-1 !border-0 !bg-transparent" />
      <span className="truncate">{data.label}</span>
      {data.points !== null && <span className="tabular-nums">+{data.points}</span>}
      <Handle type="source" position={Position.Right} className="!size-1 !border-0 !bg-transparent" />
    </div>
  )
}
