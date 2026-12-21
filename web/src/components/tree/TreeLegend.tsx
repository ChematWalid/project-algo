import { OUTCOME_ICONS, OUTCOME_SWATCHES } from "@/components/tree/outcomeStyle"
import { OUTCOMES } from "@/components/tree/treeModel"
import { useI18n } from "@/i18n/I18nProvider"
import { cn } from "@/lib/utils"

export function TreeLegend() {
  const { m } = useI18n()
  return (
    <ul aria-label={m.tree.legend} className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {OUTCOMES.map((outcome) => {
        const Icon = OUTCOME_ICONS[outcome]
        return (
          <li key={outcome} className="flex items-center gap-1.5">
            <span aria-hidden className={cn("size-3 rounded-sm", OUTCOME_SWATCHES[outcome])} />
            <Icon aria-hidden className="size-3.5" />
            {m.tree.outcome[outcome]}
          </li>
        )
      })}
    </ul>
  )
}
