import type { FormulaStatus } from "@/components/editor/useFormulaDraft"
import { useI18n, type I18nValue } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

function helpText(status: FormulaStatus, { m, number }: I18nValue): string {
  switch (status.kind) {
    case "valid":
    case "typingName":
      return m.formula.hint
    case "split":
      return format(m.formula.splitHint, { count: number(status.count) })
    case "error":
      return format(m.formula.errors[status.error], { name: status.name ?? "", count: number(status.count ?? 0) })
  }
}

type FormulaHelpProps = { id: string; status: FormulaStatus; editing: boolean }

export function FormulaHelp({ id, status, editing }: FormulaHelpProps) {
  const i18n = useI18n()
  if (!editing && status.kind === "valid") return <p id={id} className="sr-only">{i18n.m.formula.hint}</p>
  return (
    <p id={id} aria-live="polite" className={`text-xs ${status.kind === "error" ? "text-destructive" : "text-muted-foreground"}`}>
      {helpText(status, i18n)}
    </p>
  )
}
