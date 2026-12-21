import type { NodeProps } from "@xyflow/react"

import type { ColumnNodeType } from "@/components/graph/graphTypes"

export function ColumnNode({ data }: NodeProps<ColumnNodeType>) {
  return (
    <div className="flex h-full w-full flex-col justify-end border-b border-border pb-1">
      <span className="text-sm font-semibold">{data.title}</span>
      <span className="text-xs text-muted-foreground">{data.hint}</span>
    </div>
  )
}
