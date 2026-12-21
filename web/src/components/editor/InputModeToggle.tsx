import { CodeIcon, ListChecksIcon } from "lucide-react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { ClauseInputMode } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"

const ITEM = "text-muted-foreground aria-pressed:bg-secondary aria-pressed:text-foreground aria-pressed:shadow-xs"

type InputModeToggleProps = { mode: ClauseInputMode; onChange: (mode: ClauseInputMode) => void }

export function InputModeToggle({ mode, onChange }: InputModeToggleProps) {
  const { m } = useI18n()
  return (
    <ToggleGroup value={[mode]} onValueChange={(value) => value[0] && onChange(value[0] as ClauseInputMode)} variant="outline" size="sm" spacing={0} aria-label={m.formula.mode}>
      <ToggleGroupItem value="pickers" className={ITEM} aria-label={m.formula.pickers}>
        <ListChecksIcon aria-hidden />
        <span className="max-sm:sr-only">{m.formula.pickers}</span>
      </ToggleGroupItem>
      <ToggleGroupItem value="formula" className={ITEM} aria-label={m.formula.label}>
        <CodeIcon aria-hidden />
        <span className="max-sm:sr-only">{m.formula.label}</span>
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
