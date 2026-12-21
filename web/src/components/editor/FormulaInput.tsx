import { useId, useRef, type FocusEvent } from "react"

import { FormulaHelp } from "@/components/editor/FormulaHelp"
import { FormulaSuggestions } from "@/components/editor/FormulaSuggestions"
import { useFormulaDraft } from "@/components/editor/useFormulaDraft"
import { Input } from "@/components/ui/input"
import type { ClauseSides } from "@/domain/clauseFormula"
import { useI18n } from "@/i18n/I18nProvider"

type FormulaInputProps = {
  clause: ClauseSides
  serviceNames: string[]
  canSplit: boolean
  label: string
  onChange: (clause: ClauseSides) => void
  onSplit: (parts: ClauseSides[]) => void
}

export function FormulaInput({ label, ...draftOptions }: FormulaInputProps) {
  const { m } = useI18n()
  const helpId = useId()
  const input = useRef<HTMLInputElement>(null)
  const draft = useFormulaDraft(draftOptions)
  const stopWhenFocusLeaves = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) draft.stopEditing()
  }
  const pickSuggestion = (name: string) => {
    draft.complete(name)
    input.current?.focus()
  }

  return (
    <div className="grid gap-1.5" onBlur={stopWhenFocusLeaves}>
      <Input
        ref={input}
        value={draft.text}
        aria-label={label}
        aria-invalid={draft.status.kind === "error"}
        aria-describedby={helpId}
        placeholder={m.formula.placeholder}
        spellCheck={false}
        autoComplete="off"
        className="font-mono"
        onFocus={draft.startEditing}
        onChange={(event) => draft.edit(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && draft.confirmSplit()}
      />
      <FormulaHelp id={helpId} status={draft.status} editing={draft.editing} />
      <FormulaSuggestions names={draft.suggestions} onPick={pickSuggestion} />
    </div>
  )
}
