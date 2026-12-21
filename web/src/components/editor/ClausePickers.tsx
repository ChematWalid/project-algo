import { ServicePicker } from "@/components/editor/ServicePicker"
import type { ClauseItem } from "@/domain/problem"
import { useI18n } from "@/i18n/I18nProvider"

export const SIDE_LABEL = "text-end text-xs font-medium text-muted-foreground uppercase sm:text-start"

type ClausePickersProps = { clause: ClauseItem; number: number; serviceNames: string[]; update: (changes: Partial<ClauseItem>) => void }

export function ClausePickers({ clause, number, serviceNames, update }: ClausePickersProps) {
  const { m } = useI18n()
  return (
    <>
      <span className={SIDE_LABEL} aria-hidden>{m.editor.ifShort}</span>
      <ServicePicker
        label={`${m.editor.ifLabel} · #${number}`}
        names={serviceNames}
        selected={clause.ifNames}
        joiner={m.clause.and}
        emptyText={m.editor.ifEmpty}
        onChange={(ifNames) => update({ ifNames })}
      />
      <span className={SIDE_LABEL} aria-hidden>{m.editor.thenShort}</span>
      <ServicePicker
        label={`${m.editor.thenLabel} · #${number}`}
        names={serviceNames}
        selected={clause.thenNames}
        joiner={m.clause.or}
        emptyText={m.editor.thenEmpty}
        onChange={(thenNames) => update({ thenNames })}
      />
    </>
  )
}
