import { MarkerType, type Edge } from "@xyflow/react"

import type { ClauseNodeType, ProblemNode, ServiceNodeType } from "@/components/graph/graphTypes"
import { layoutGraph } from "@/components/graph/layoutGraph"
import type { ClauseItem, Problem, WishItem } from "@/domain/problem"

export type GraphLabels = { requires: string; conflict: string; rule: (number: number) => string; wish: (number: number) => string }

const SERVICE_SIZE = { width: 152, height: 60 }
const CLAUSE_SIZE = { width: 104, height: 36 }
const ARROW = { type: MarkerType.ArrowClosed, width: 16, height: 16 }

function serviceId(name: string): string {
  return `service:${name}`
}

function isSingleWish(wish: WishItem): boolean {
  return wish.ifNames.length === 0 && wish.thenNames.length === 1
}

function serviceNodes(problem: Problem, enabled: Set<string> | null): ServiceNodeType[] {
  const wanted = new Map<string, number>()
  for (const wish of problem.wishes.filter(isSingleWish)) wanted.set(wish.thenNames[0], (wanted.get(wish.thenNames[0]) ?? 0) + wish.points)
  return problem.services.map((service) => ({
    id: serviceId(service.name),
    type: "service",
    position: { x: 0, y: 0 },
    data: { name: service.name, cost: service.cost, wantedPoints: wanted.get(service.name) ?? 0, enabled: enabled ? enabled.has(service.name) : null },
  }))
}

function directRuleEdge(rule: ClauseItem, index: number, labels: GraphLabels): Edge | null {
  if (rule.ifNames.length === 1 && rule.thenNames.length === 1) {
    return { id: `rule:${index}`, source: serviceId(rule.ifNames[0]), target: serviceId(rule.thenNames[0]), label: labels.requires, markerEnd: ARROW, className: "edge-requires" }
  }
  if (rule.ifNames.length === 2 && rule.thenNames.length === 0) {
    return { id: `rule:${index}`, source: serviceId(rule.ifNames[0]), target: serviceId(rule.ifNames[1]), label: labels.conflict, className: "edge-conflict" }
  }
  return null
}

function clauseNode(id: string, label: string, kind: "rule" | "wish", points: number | null): ClauseNodeType {
  return { id, type: "clause", position: { x: 0, y: 0 }, data: { label, kind, points } }
}

function clauseEdges(id: string, clause: ClauseItem, kind: "rule" | "wish"): Edge[] {
  const fromIfs = clause.ifNames.map((name) => ({ id: `${id}:if:${name}`, source: serviceId(name), target: id, className: `edge-${kind}` }))
  const toThens = clause.thenNames.map((name) => ({ id: `${id}:then:${name}`, source: id, target: serviceId(name), markerEnd: ARROW, className: `edge-${kind}` }))
  return [...fromIfs, ...toThens]
}

export function buildProblemGraph(problem: Problem, enabled: Set<string> | null, labels: GraphLabels) {
  const nodes: ProblemNode[] = serviceNodes(problem, enabled)
  const edges: Edge[] = []
  problem.rules.forEach((rule, index) => {
    const direct = directRuleEdge(rule, index, labels)
    if (direct) return edges.push(direct)
    const id = `rule-node:${index}`
    nodes.push(clauseNode(id, labels.rule(index + 1), "rule", null))
    edges.push(...clauseEdges(id, rule, "rule"))
  })
  problem.wishes.forEach((wish, index) => {
    if (isSingleWish(wish)) return
    const id = `wish-node:${index}`
    nodes.push(clauseNode(id, labels.wish(index + 1), "wish", wish.points))
    edges.push(...clauseEdges(id, wish, "wish"))
  })
  return { nodes: layoutGraph(nodes, edges, (node) => (node.type === "service" ? SERVICE_SIZE : CLAUSE_SIZE)), edges }
}
