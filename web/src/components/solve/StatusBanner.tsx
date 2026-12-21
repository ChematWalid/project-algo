import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react"

import type { RunStatus, StatusTone } from "@/components/solve/runStatus"
import { cn } from "@/lib/utils"

const ICONS: Record<StatusTone, typeof InfoIcon> = {
  success: CircleCheckIcon,
  neutral: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleAlertIcon,
}

const TONES: Record<StatusTone, string> = {
  success: "border-s-selected",
  neutral: "border-s-border",
  warning: "border-s-outcome-budget",
  error: "border-s-destructive text-destructive",
}

export function StatusBanner({ status }: { status: RunStatus }) {
  const Icon = ICONS[status.tone]
  return (
    <div role={status.tone === "error" ? "alert" : "status"} className={cn("flex gap-2 rounded-md border border-s-4 border-border bg-muted/50 p-3 text-sm", TONES[status.tone])}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">
        <p className="font-medium">{status.text}</p>
        {status.detail && <p className="mt-1 break-words font-mono text-xs">{status.detail}</p>}
      </div>
    </div>
  )
}
