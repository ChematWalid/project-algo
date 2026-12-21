import { createId, type ClauseItem, type Problem, type WishItem } from "@/domain/problem"

type JsonClause = { if?: string[]; then?: string[] }
type JsonRule = JsonClause & { formula?: string }
type JsonWish = JsonClause & { points: number }

export type ProblemJson = {
  budget: number
  services: Record<string, number>
  rules: JsonRule[]
  wishes: JsonWish[]
}

export type ReadResult = { ok: true; problem: Problem } | { ok: false; error: string }

function clauseToJson(clause: ClauseItem): JsonClause {
  const json: JsonClause = {}
  if (clause.ifNames.length > 0) json.if = clause.ifNames
  if (clause.thenNames.length > 0) json.then = clause.thenNames
  return json
}

function ruleToJson(rule: ClauseItem): JsonRule {
  return rule.formula === undefined ? clauseToJson(rule) : { ...clauseToJson(rule), formula: rule.formula }
}

export function problemToJson(problem: Problem): ProblemJson {
  return {
    budget: problem.budget,
    services: Object.fromEntries(problem.services.map((service) => [service.name, service.cost])),
    rules: problem.rules.map(ruleToJson),
    wishes: problem.wishes.map((wish) => ({ ...clauseToJson(wish), points: wish.points })),
  }
}

export function problemToText(problem: Problem): string {
  return JSON.stringify(problemToJson(problem), null, 2)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function readNames(value: unknown, where: string): string[] {
  if (value === undefined) return []
  if (!Array.isArray(value) || !value.every((name) => typeof name === "string")) {
    throw new Error(`${where} must be a list of service names`)
  }
  return value
}

function readNumber(value: unknown, where: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error(`${where} must be a whole number of at least 0`)
  }
  return value
}

function readList(root: Record<string, unknown>, key: string): unknown[] {
  const value = root[key] ?? []
  if (!Array.isArray(value)) throw new Error(`"${key}" must be a list`)
  return value
}

function readClause(value: unknown, where: string): ClauseItem {
  if (!isRecord(value)) throw new Error(`${where} must be an object`)
  return { id: createId(), ifNames: readNames(value.if, `"if" of ${where}`), thenNames: readNames(value.then, `"then" of ${where}`) }
}

function readRule(value: unknown, where: string): ClauseItem {
  const clause = readClause(value, where)
  const formula = isRecord(value) ? value.formula : undefined
  if (formula === undefined) return clause
  if (typeof formula !== "string") throw new Error(`the formula of ${where} must be text`)
  return { ...clause, formula }
}

function readWish(value: unknown, where: string): WishItem {
  const clause = readClause(value, where)
  const points = isRecord(value) ? value.points : undefined
  return { ...clause, points: readNumber(points, `points of ${where}`) }
}

function readProblem(root: unknown): Problem {
  if (!isRecord(root)) throw new Error("the file must hold one JSON object")
  if (!isRecord(root.services)) throw new Error('"services" must map each name to its cost')
  const services = Object.entries(root.services).map(([name, cost]) => ({
    id: createId(),
    name,
    cost: readNumber(cost, `the cost of ${name}`),
  }))
  return {
    budget: readNumber(root.budget, "the budget"),
    services,
    rules: readList(root, "rules").map((rule, index) => readRule(rule, `rule ${index + 1}`)),
    wishes: readList(root, "wishes").map((wish, index) => readWish(wish, `wish ${index + 1}`)),
  }
}

export function problemFromText(text: string): ReadResult {
  try {
    return { ok: true, problem: readProblem(JSON.parse(text)) }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}
