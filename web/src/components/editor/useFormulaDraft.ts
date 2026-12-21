import { useState } from "react"

import { currentWord, formatFormula, parseFormula, type ClauseSides, type FormulaError } from "@/domain/clauseFormula"

const MAX_SUGGESTIONS = 8

export type FormulaStatus =
  | { kind: "valid" }
  | { kind: "typingName" }
  | { kind: "split"; count: number }
  | { kind: "error"; error: FormulaError | "oneClauseOnly"; name?: string; count?: number }

type FormulaDraftOptions = {
  clause: ClauseSides
  serviceNames: string[]
  canSplit: boolean
  onChange: (clause: ClauseSides) => void
  onSplit: (parts: ClauseSides[]) => void
}

function matchingNames(text: string, serviceNames: string[]): string[] {
  if (text.trimEnd().endsWith(")")) return []
  const word = currentWord(text).toLowerCase()
  return serviceNames.filter((name) => name.toLowerCase().startsWith(word) && name.toLowerCase() !== word).slice(0, MAX_SUGGESTIONS)
}

function statusOf(text: string, serviceNames: string[], canSplit: boolean): { status: FormulaStatus; clauses: ClauseSides[] } {
  const result = parseFormula(text, serviceNames)
  if (!result.ok) return { status: { kind: "error", error: result.error, name: result.name }, clauses: [] }
  const count = result.clauses.length
  if (count === 1) return { status: { kind: "valid" }, clauses: result.clauses }
  if (!canSplit) return { status: { kind: "error", error: "oneClauseOnly", count }, clauses: [] }
  return { status: { kind: "split", count }, clauses: result.clauses }
}

export function useFormulaDraft({ clause, serviceNames, canSplit, onChange, onSplit }: FormulaDraftOptions) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const text = editing ? draft : formatFormula(clause)
  const { status, clauses } = statusOf(text, serviceNames, canSplit)
  const suggestions = editing ? matchingNames(draft, serviceNames) : []
  const isTypingName = status.kind === "error" && status.error === "unknownName" && suggestions.length > 0
  const shownStatus: FormulaStatus = isTypingName ? { kind: "typingName" } : status

  const edit = (next: string) => {
    setDraft(next)
    const parsed = statusOf(next, serviceNames, canSplit)
    if (parsed.status.kind === "valid") onChange(parsed.clauses[0])
  }

  return {
    text,
    editing,
    status: shownStatus,
    suggestions,
    edit,
    complete: (name: string) => edit(draft.slice(0, draft.length - currentWord(draft).length) + name),
    confirmSplit: () => {
      if (status.kind !== "split") return
      onSplit(clauses)
      setEditing(false)
    },
    startEditing: () => {
      if (!editing) setDraft(text)
      setEditing(true)
    },
    stopEditing: () => setEditing(false),
  }
}
