import type { Edge } from "@xyflow/react"

import { CLAUSE_SIZE, COLUMN_X, SERVICE_SIZE, serviceY, stackNearLinks } from "@/components/graph/columnLayout"
import type { ClauseKind, ClauseNodeType, ColumnNodeType, ServiceNodeType } from "@/components/graph/graphTypes"
import { isClauseMet } from "@/domain/clauseStatus"
import type { ClauseItem, Problem, WishItem } from "@/domain/problem"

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

function clauseGroup(kind: ClauseKind, clauses: (ClauseItem | WishItem)[], problem: Problem, enabled: Set<string> | null, text: GraphText) {
  const rowOf = new Map(problem.services.map((service, index) => [service.name, serviceY(index)]))
  const names = (clause: ClauseItem) => [...new Set([...clause.ifNames, ...clause.thenNames])].filter((name) => rowOf.has(name))
  const ys = stackNearLinks(clauses.map((clause) => names(clause).map((name) => rowOf.get(name) ?? 0)))
  const nodes: ClauseNodeType[] = clauses.map((clause, index) => {
    const data = { kind, sentence: text.describe(clause), points: "points" in clause ? clause.points : null, met: enabled ? isClauseMet(clause, enabled) : null }
    return {
      id: `${kind}:${clause.id}`,
      type: "clause",
      position: { x: COLUMN_X[kind], y: ys[index] },
      ...CLAUSE_SIZE,
      ariaLabel: text.clauseLabel(data.sentence, data.points, data.met),
      data,
    }
  })
  const edges: Edge[] = clauses.flatMap((clause) =>
    names(clause).map((name) => {
      const clauseNode = `${kind}:${clause.id}`
      const [source, target] = kind === "rule" ? [clauseNode, serviceId(name)] : [serviceId(name), clauseNode]
      return { id: `${clauseNode}->${name}`, source, target, className: `edge-${kind}` }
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
  const rules = clauseGroup("rule", problem.rules, problem, enabled, text)
  const wishes = clauseGroup("wish", problem.wishes, problem, enabled, text)
  return {
    nodes: [...columnNodes(text), ...serviceNodes(problem, enabled, text), ...rules.nodes, ...wishes.nodes],
    edges: [...rules.edges, ...wishes.edges],
  }
}
