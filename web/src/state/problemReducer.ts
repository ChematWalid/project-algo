import {
  createId,
  isEmptyClause,
  type ClauseItem,
  type ClauseKind,
  type Problem,
  type WishItem,
} from "@/domain/problem"
import type { ClauseSides } from "@/domain/clauseFormula"
import { formulaReads, renameInFormula } from "@/domain/formulaText"
import { flattenGroups, groupRules } from "@/domain/ruleGroups"

export type ProblemAction =
  | { type: "replace"; problem: Problem }
  | { type: "setBudget"; budget: number }
  | { type: "addService"; name: string }
  | { type: "renameService"; id: string; name: string }
  | { type: "setCost"; id: string; cost: number }
  | { type: "removeService"; id: string }
  | { type: "addClause"; kind: ClauseKind }
  | { type: "updateClause"; kind: ClauseKind; clause: ClauseItem | WishItem }
  | { type: "removeClause"; kind: ClauseKind; id: string }
  | { type: "setRuleFormula"; id: string; formula: string; parts: ClauseSides[] }

const DEFAULT_WISH_POINTS = 1

function renameInClause<T extends ClauseItem>(clause: T, from: string, to: string): T {
  const rename = (name: string) => (name === from ? to : name)
  return { ...clause, ifNames: clause.ifNames.map(rename), thenNames: clause.thenNames.map(rename) }
}

function dropFromClause<T extends ClauseItem>(clause: T, name: string): T {
  const keep = (other: string) => other !== name
  return { ...clause, ifNames: clause.ifNames.filter(keep), thenNames: clause.thenNames.filter(keep) }
}

function withFormula(rule: ClauseItem, formula: string | undefined): ClauseItem {
  const clause: ClauseItem = { id: rule.id, ifNames: rule.ifNames, thenNames: rule.thenNames }
  return formula === undefined ? clause : { ...clause, formula }
}

function renameInRule(rule: ClauseItem, from: string, to: string, knownNames: string[]): ClauseItem {
  const renamed = renameInClause(rule, from, to)
  return rule.formula === undefined ? renamed : withFormula(renamed, renameInFormula(rule.formula, from, to, knownNames))
}

function dropFromRule(rule: ClauseItem, name: string, remainingNames: string[]): ClauseItem {
  const dropped = dropFromClause(rule, name)
  return rule.formula !== undefined && formulaReads(rule.formula, remainingNames) ? dropped : withFormula(dropped, undefined)
}

function renameService(problem: Problem, id: string, name: string): Problem {
  const service = problem.services.find((item) => item.id === id)
  if (!service || problem.services.some((item) => item.id !== id && item.name === name)) return problem
  return {
    ...problem,
    services: problem.services.map((item) => (item.id === id ? { ...item, name } : item)),
    rules: problem.rules.map((rule) => renameInRule(rule, service.name, name, problem.services.map((item) => item.name))),
    wishes: problem.wishes.map((wish) => renameInClause(wish, service.name, name)),
  }
}

function removeService(problem: Problem, id: string): Problem {
  const service = problem.services.find((item) => item.id === id)
  if (!service) return problem
  const keepNonEmpty = (clause: ClauseItem) => !isEmptyClause(clause)
  const remainingNames = problem.services.filter((item) => item.id !== id).map((item) => item.name)
  return {
    ...problem,
    services: problem.services.filter((item) => item.id !== id),
    rules: problem.rules.map((rule) => dropFromRule(rule, service.name, remainingNames)).filter(keepNonEmpty),
    wishes: problem.wishes.map((wish) => dropFromClause(wish, service.name)).filter(keepNonEmpty),
  }
}

function addClause(problem: Problem, kind: ClauseKind): Problem {
  const clause = { id: createId(), ifNames: [], thenNames: [] }
  if (kind === "rules") return { ...problem, rules: [...problem.rules, clause] }
  return { ...problem, wishes: [...problem.wishes, { ...clause, points: DEFAULT_WISH_POINTS }] }
}

function updateClause(problem: Problem, kind: ClauseKind, clause: ClauseItem | WishItem): Problem {
  if (kind === "rules") {
    return { ...problem, rules: problem.rules.map((item) => (item.id === clause.id ? clause : item)) }
  }
  const wish = clause as WishItem
  return { ...problem, wishes: problem.wishes.map((item) => (item.id === wish.id ? wish : item)) }
}

function removeClause(problem: Problem, kind: ClauseKind, id: string): Problem {
  if (kind === "rules") return { ...problem, rules: flattenGroups(groupRules(problem.rules).filter((group) => group.id !== id)) }
  return { ...problem, wishes: problem.wishes.filter((item) => item.id !== id) }
}

function setRuleFormula(problem: Problem, id: string, formula: string, parts: ClauseSides[]): Problem {
  const keptFormula = parts.length > 1 ? formula : undefined
  const replace = (index: number, part: ClauseSides) => withFormula({ id: index === 0 ? id : createId(), ...part }, keptFormula)
  const groups = groupRules(problem.rules).map((group) => (group.id === id ? { ...group, clauses: parts.map((part, index) => replace(index, part)) } : group))
  return { ...problem, rules: flattenGroups(groups) }
}

export function problemReducer(problem: Problem, action: ProblemAction): Problem {
  switch (action.type) {
    case "replace":
      return action.problem
    case "setBudget":
      return { ...problem, budget: action.budget }
    case "addService":
      return { ...problem, services: [...problem.services, { id: createId(), name: action.name, cost: 0 }] }
    case "renameService":
      return renameService(problem, action.id, action.name)
    case "setCost":
      return { ...problem, services: problem.services.map((item) => (item.id === action.id ? { ...item, cost: action.cost } : item)) }
    case "removeService":
      return removeService(problem, action.id)
    case "setRuleFormula":
      return setRuleFormula(problem, action.id, action.formula, action.parts)
    case "addClause":
      return addClause(problem, action.kind)
    case "updateClause":
      return updateClause(problem, action.kind, action.clause)
    case "removeClause":
      return removeClause(problem, action.kind, action.id)
  }
}

export function nextServiceName(problem: Problem): string {
  const taken = new Set(problem.services.map((service) => service.name))
  let number = problem.services.length + 1
  while (taken.has(`S${number}`)) number += 1
  return `S${number}`
}
