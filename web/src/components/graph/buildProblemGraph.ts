import type { Edge } from "@xyflow/react"

import { CLAUSE_SIZE, COLUMN_X, SERVICE_SIZE, serviceY, stackNearLinks } from "@/components/graph/columnLayout"
import type { ClauseKind, ClauseNodeType, ColumnNodeType, ServiceNodeType } from "@/components/graph/graphTypes"
import { isClauseMet } from "@/domain/clauseStatus"
import type { ClauseItem, Problem, WishItem } from "@/domain/problem"
import { groupRules } from "@/domain/ruleGroups"

export type GraphText = {
  serviceLabel: (name: string, cost: number, enabled: boolean | null) => string
  clauseLabel: (sentence: string, points: number | null, met: boolean | null) => string
  describe: (clause: ClauseItem) => string
  columns: Record<"rule" | "service" | "wish", { title: string; hint: string }>
}

const serviceId = (name: string) => `service:${name}`

function serviceNodes(problem: Problem, enabled: Set<string> | null, text: GraphText): ServiceNodeType[] {
  return problem.services.map((service, index) => ({
    id: serviceId(service.name),
    type: "service",
    position: { x: COLUMN_X.service, y: serviceY(index) },
    ...SERVICE_SIZE,
    ariaLabel: text.serviceLabel(service.name, service.cost, enabled ? enabled.has(service.name) : null),
    data: { name: service.name, cost: service.cost, enabled: enabled ? enabled.has(service.name) : null },
  }))
}

type ClauseCard = { id: string; clauses: ClauseItem[]; points: number | null }

function ruleCards(rules: ClauseItem[]): ClauseCard[] {
  return groupRules(rules).map((group) => ({ id: group.id, clauses: group.clauses, points: null }))
}

function wishCards(wishes: WishItem[]): ClauseCard[] {
  return wishes.map((wish) => ({ id: wish.id, clauses: [wish], points: wish.points }))
}

function cardNames(card: ClauseCard): string[] {
  return [...new Set(card.clauses.flatMap((clause) => [...clause.ifNames, ...clause.thenNames]))]
}

function clauseGroup(kind: ClauseKind, cards: ClauseCard[], problem: Problem, enabled: Set<string> | null, text: GraphText) {
  const rowOf = new Map(problem.services.map((service, index) => [service.name, serviceY(index)]))
  const names = (card: ClauseCard) => cardNames(card).filter((name) => rowOf.has(name))
  const ys = stackNearLinks(cards.map((card) => names(card).map((name) => rowOf.get(name) ?? 0)))
  const nodes: ClauseNodeType[] = cards.map((card, index) => {
    const met = enabled ? card.clauses.every((clause) => isClauseMet(clause, enabled)) : null
    const data = { kind, sentence: card.clauses.map(text.describe).join(" · "), points: card.points, met }
    return {
      id: `${kind}:${card.id}`,
      type: "clause",
      position: { x: COLUMN_X[kind], y: ys[index] },
      ...CLAUSE_SIZE,
      ariaLabel: text.clauseLabel(data.sentence, data.points, data.met),
      data,
    }
  })
  const edges: Edge[] = cards.flatMap((card) =>
    names(card).map((name) => {
      const cardNode = `${kind}:${card.id}`
      const [source, target] = kind === "rule" ? [cardNode, serviceId(name)] : [serviceId(name), cardNode]
      return { id: `${cardNode}->${name}`, source, target, className: `edge-${kind}` }
    }),
  )
  return { nodes, edges }
}

function columnNodes(text: GraphText): ColumnNodeType[] {
  return (["rule", "service", "wish"] as const).map((kind) => ({
    id: `column:${kind}`,
    type: "column",
    position: { x: COLUMN_X[kind], y: 0 },
    draggable: false,
    focusable: false,
    selectable: false,
    width: kind === "service" ? SERVICE_SIZE.width : CLAUSE_SIZE.width,
    height: 40,
    data: text.columns[kind],
  }))
}

export function buildProblemGraph(problem: Problem, enabled: Set<string> | null, text: GraphText) {
  const rules = clauseGroup("rule", ruleCards(problem.rules), problem, enabled, text)
  const wishes = clauseGroup("wish", wishCards(problem.wishes), problem, enabled, text)
  return {
    nodes: [...columnNodes(text), ...serviceNodes(problem, enabled, text), ...rules.nodes, ...wishes.nodes],
    edges: [...rules.edges, ...wishes.edges],
  }
}
