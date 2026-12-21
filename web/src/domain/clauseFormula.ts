import { TooComplexError, toDisjunctions, type Literal } from "@/domain/formulaClauses"
import { FormulaSyntaxError, normalizeFormula, readFormula, type SyntaxProblem } from "@/domain/formulaSyntax"

export type ClauseSides = { ifNames: string[]; thenNames: string[] }

export type FormulaError = SyntaxProblem | "tooComplex" | "alwaysTrue"

export type FormulaResult = { ok: true; clauses: ClauseSides[] } | { ok: false; error: FormulaError; name?: string }

function namesWhere(literals: Literal[], positive: boolean): string[] {
  return [...new Set(literals.filter((literal) => literal.positive === positive).map((literal) => literal.name))]
}

function toSides(literals: Literal[]): ClauseSides {
  return { ifNames: namesWhere(literals, false), thenNames: namesWhere(literals, true) }
}

function isAlwaysTrue({ ifNames, thenNames }: ClauseSides): boolean {
  return ifNames.some((name) => thenNames.includes(name))
}

function sameClause(a: ClauseSides, b: ClauseSides): boolean {
  const key = (sides: ClauseSides) => [[...sides.ifNames].sort().join("&"), [...sides.thenNames].sort().join("|")].join("→")
  return key(a) === key(b)
}

function distinct(clauses: ClauseSides[]): ClauseSides[] {
  return clauses.filter((clause, index) => clauses.findIndex((other) => sameClause(clause, other)) === index)
}

export function parseFormula(text: string, knownNames: string[]): FormulaResult {
  try {
    const clauses = distinct(toDisjunctions(readFormula(text, knownNames)).map(toSides).filter((clause) => !isAlwaysTrue(clause)))
    if (clauses.length === 0) return { ok: false, error: "alwaysTrue" }
    return { ok: true, clauses }
  } catch (error) {
    if (error instanceof FormulaSyntaxError) return { ok: false, error: error.problem, name: error.serviceName }
    if (error instanceof TooComplexError) return { ok: false, error: "tooComplex" }
    throw error
  }
}

export function formatFormula({ ifNames, thenNames }: ClauseSides): string {
  if (ifNames.length === 0) return thenNames.join(" | ")
  const premise = ifNames.join(" & ")
  if (thenNames.length > 0) return `${premise} -> ${thenNames.join(" | ")}`
  return ifNames.length === 1 ? `!${premise}` : `!(${premise})`
}

export function currentWord(text: string): string {
  return normalizeFormula(text).split(/[()!&|→]/).at(-1)?.trimStart() ?? ""
}
