import { FormulaSyntaxError, readFormula, type Formula } from "@/domain/formulaSyntax"

const LEVEL = { implies: 1, or: 2, and: 3, not: 4, name: 5 }
const SYMBOL = { implies: " -> ", or: " | ", and: " & " }

function printPart(formula: Formula, outerLevel: number): string {
  const text = printFormula(formula)
  return LEVEL[formula.kind] < outerLevel ? `(${text})` : text
}

export function printFormula(formula: Formula): string {
  switch (formula.kind) {
    case "name":
      return formula.name
    case "not":
      return `!${printPart(formula.operand, LEVEL.not)}`
    case "implies":
      return printPart(formula.left, LEVEL.implies + 1) + SYMBOL.implies + printPart(formula.right, LEVEL.implies)
    default:
      return printPart(formula.left, LEVEL[formula.kind]) + SYMBOL[formula.kind] + printPart(formula.right, LEVEL[formula.kind])
  }
}

function renameNames(formula: Formula, from: string, to: string): Formula {
  switch (formula.kind) {
    case "name":
      return formula.name === from ? { kind: "name", name: to } : formula
    case "not":
      return { kind: "not", operand: renameNames(formula.operand, from, to) }
    default:
      return { ...formula, left: renameNames(formula.left, from, to), right: renameNames(formula.right, from, to) }
  }
}

export function renameInFormula(text: string, from: string, to: string, knownNames: string[]): string | undefined {
  try {
    return printFormula(renameNames(readFormula(text, knownNames), from, to))
  } catch (error) {
    if (error instanceof FormulaSyntaxError) return undefined
    throw error
  }
}

export function formulaReads(text: string, knownNames: string[]): boolean {
  return renameInFormula(text, "", "", knownNames) !== undefined
}
