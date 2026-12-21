import { useState } from "react"

import { currentWord, parseFormula, type ClauseSides, type FormulaError } from "@/domain/clauseFormula"

const MAX_SUGGESTIONS = 8

export type FormulaStatus =
  | { kind: "valid"; count: number }
  | { kind: "typingName" }
  | { kind: "error"; error: FormulaError | "oneClauseOnly"; name?: string; count?: number }

type FormulaDraftOptions = {
  value: string
  serviceNames: string[]
  allowsSeveralClauses: boolean
  onChange: (formula: string, clauses: ClauseSides[]) => void
}

function matchingNames(text: string, serviceNames: string[]): string[] {
  if (text.trimEnd().endsWith(")")) return []
  const word = currentWord(text).toLowerCase()
  return serviceNames.filter((name) => name.toLowerCase().startsWith(word) && name.toLowerCase() !== word).slice(0, MAX_SUGGESTIONS)
}

function checkFormula(text: string, serviceNames: string[], allowsSeveralClauses: boolean): { status: FormulaStatus; clauses: ClauseSides[] } {
  const result = parseFormula(text, serviceNames)
  if (!result.ok) return { status: { kind: "error", error: result.error, name: result.name }, clauses: [] }
  const count = result.clauses.length
  if (count > 1 && !allowsSeveralClauses) return { status: { kind: "error", error: "oneClauseOnly", count }, clauses: [] }
  return { status: { kind: "valid", count }, clauses: result.clauses }
}

export function useFormulaDraft({ value, serviceNames, allowsSeveralClauses, onChange }: FormulaDraftOptions) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const text = editing ? draft : value
  const { status } = checkFormula(text, serviceNames, allowsSeveralClauses)
  const suggestions = editing ? matchingNames(draft, serviceNames) : []
  const isTypingName = status.kind === "error" && status.error === "unknownName" && suggestions.length > 0
  const shownStatus: FormulaStatus = isTypingName ? { kind: "typingName" } : status

  const edit = (next: string) => {
    setDraft(next)
    const checked = checkFormula(next, serviceNames, allowsSeveralClauses)
    if (checked.status.kind === "valid") onChange(next.trim(), checked.clauses)
  }

  return {
    text,
    editing,
    status: shownStatus,
    suggestions,
    edit,
    complete: (name: string) => edit(draft.slice(0, draft.length - currentWord(draft).length) + name),
    startEditing: () => {
      if (!editing) setDraft(text)
      setEditing(true)
    },
    stopEditing: () => setEditing(false),
  }
}
