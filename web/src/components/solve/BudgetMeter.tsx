import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

export function BudgetMeter({ cost, budget }: { cost: number; budget: number }) {
  const { m, number } = useI18n()
  const share = budget > 0 ? Math.min(cost / budget, 1) : 1
  return (
    <div className="grid gap-1.5">
      <p className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
        <span>{m.solve.cost}</span>
        <span className="font-mono tabular-nums">
          <span className="text-sm font-medium text-foreground">{number(cost)}</span> {format(m.solve.ofBudget, { budget: number(budget) })}
        </span>
      </p>
      <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-foreground" style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  )
}
