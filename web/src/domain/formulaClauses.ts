import type { Formula } from "@/domain/formulaSyntax"

export type Literal = { name: string; positive: boolean }
type Disjunction = Literal[]

export const MAX_CLAUSES = 16

export class TooComplexError extends Error {}

function both(left: Disjunction[], right: Disjunction[]): Disjunction[] {
  return [...left, ...right]
}

function either(left: Disjunction[], right: Disjunction[]): Disjunction[] {
  if (left.length * right.length > MAX_CLAUSES) throw new TooComplexError()
  return left.flatMap((leftClause) => right.map((rightClause) => [...leftClause, ...rightClause]))
}

export function toDisjunctions(formula: Formula, positive = true): Disjunction[] {
  switch (formula.kind) {
    case "name":
      return [[{ name: formula.name, positive }]]
    case "not":
      return toDisjunctions(formula.operand, !positive)
    case "and": {
      const [left, right] = [toDisjunctions(formula.left, positive), toDisjunctions(formula.right, positive)]
      return positive ? both(left, right) : either(left, right)
    }
    case "or": {
      const [left, right] = [toDisjunctions(formula.left, positive), toDisjunctions(formula.right, positive)]
      return positive ? either(left, right) : both(left, right)
    }
    case "implies": {
      const [left, right] = [toDisjunctions(formula.left, !positive), toDisjunctions(formula.right, positive)]
      return positive ? either(left, right) : both(left, right)
    }
  }
}
