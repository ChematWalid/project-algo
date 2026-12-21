import { Handle, Position, type NodeProps } from "@xyflow/react"
import { CheckIcon, XIcon } from "lucide-react"

import type { ClauseNodeType } from "@/components/graph/graphTypes"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"
import { cn } from "@/lib/utils"

const HIDDEN_HANDLE = "!size-1 !border-0 !bg-transparent"

function useStatusText(kind: ClauseNodeType["data"]["kind"], met: boolean) {
  const { m } = useI18n()
  if (kind === "rule") return met ? m.graph.holds : m.graph.broken
  return met ? m.graph.earned : m.graph.missed
}

function Status({ kind, met }: { kind: ClauseNodeType["data"]["kind"]; met: boolean }) {
  const Icon = met ? CheckIcon : XIcon
  return (
    <span className="flex shrink-0 items-center gap-0.5 text-[0.7rem]">
      <Icon aria-hidden className="size-3" />
      {useStatusText(kind, met)}
    </span>
  )
}

export function ClauseNode({ data }: NodeProps<ClauseNodeType>) {
  const { m, number } = useI18n()
  const isRule = data.kind === "rule"
  return (
    <div
      className={cn(
        "flex h-full w-full cursor-grab flex-col justify-center gap-1 rounded-lg border px-3 active:cursor-grabbing",
        isRule ? "border-foreground/60 bg-card shadow-card" : "border-dashed border-muted-foreground bg-muted/60",
        data.met === false && "opacity-55",
      )}
    >
      {!isRule && <Handle type="target" position={Position.Left} className={HIDDEN_HANDLE} />}
      <div className="flex items-center justify-between gap-2 text-muted-foreground">
        {data.points === null ? (
          <span className="text-[0.7rem] font-medium tracking-wide uppercase">{m.graph.ruleTag}</span>
        ) : (
          <span className="font-mono text-xs font-semibold text-foreground tabular-nums">{format(m.graph.points, { value: number(data.points) })}</span>
        )}
        {data.met !== null && <Status kind={data.kind} met={data.met} />}
      </div>
      <p className="line-clamp-2 text-xs leading-snug" title={data.sentence}>{data.sentence}</p>
      {isRule && <Handle type="source" position={Position.Right} className={HIDDEN_HANDLE} />}
    </div>
  )
}
