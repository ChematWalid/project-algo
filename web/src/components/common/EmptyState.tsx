import type { ReactNode } from "react"

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
      <p className="max-w-prose text-pretty">{children}</p>
      {action}
    </div>
  )
}
