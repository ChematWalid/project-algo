import { useI18n } from "@/i18n/I18nProvider"

export function FormulaPreview({ formula }: { formula: string }) {
  const { m } = useI18n()
  return (
    <div className="grid gap-1">
      <code className="rounded-md border border-border bg-muted/50 px-2.5 py-1.5 font-mono text-sm">{formula}</code>
      <p className="text-xs text-muted-foreground">{m.formula.editInFormula}</p>
    </div>
  )
}
