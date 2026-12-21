import { Handle, Position, type NodeProps } from "@xyflow/react"

import type { ServiceNodeType } from "@/components/graph/graphTypes"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import { cn } from "@/lib/utils"

const HIDDEN_HANDLE = "!size-1 !border-0 !bg-transparent"

export function ServiceNode({ data }: NodeProps<ServiceNodeType>) {
  const { m, number } = useI18n()
  return (
    <div
      className={cn(
        "flex h-full w-full cursor-grab flex-col justify-center rounded-lg border bg-card px-3 shadow-card active:cursor-grabbing",
        data.enabled === true && "border-selected bg-selected-soft",
        data.enabled === false && "border-dashed text-muted-foreground",
      )}
    >
      <Handle type="target" position={Position.Left} className={HIDDEN_HANDLE} />
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-semibold">{data.name}</span>
        {data.enabled !== null && (
          <span className={cn("rounded px-1.5 font-mono text-[0.7rem]", data.enabled ? "bg-selected text-white" : "bg-muted")}>
            {data.enabled ? m.graph.on : m.graph.off}
          </span>
        )}
      </div>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{format(m.graph.cost, { value: number(data.cost) })}</span>
      <Handle type="source" position={Position.Right} className={HIDDEN_HANDLE} />
    </div>
  )
}
