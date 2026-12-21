import type { GraphText } from "@/components/graph/buildProblemGraph"
import { describeClause } from "@/i18n/describeClause"
import { format } from "@/i18n/locales"
import type { Messages } from "@/i18n/messages/en"

function status(m: Messages, met: boolean | null, points: number | null): string {
  if (met === null) return ""
  if (points === null) return met ? m.graph.holds : m.graph.broken
  return met ? m.graph.earned : m.graph.missed
}

export function graphText(m: Messages, number: (value: number) => string): GraphText {
  return {
    describe: (clause) => describeClause(m, clause),
    serviceLabel: (name, cost, enabled) =>
      [name, format(m.graph.cost, { value: number(cost) }), enabled === null ? "" : enabled ? m.graph.on : m.graph.off].filter(Boolean).join(", "),
    clauseLabel: (sentence, points, met) =>
      [points === null ? m.graph.ruleTag : format(m.graph.points, { value: number(points) }), sentence, status(m, met, points)].filter(Boolean).join(", "),
    columns: {
      rule: { title: m.graph.ruleTitle, hint: m.graph.ruleHint },
      service: { title: m.graph.serviceTitle, hint: m.graph.serviceHint },
      wish: { title: m.graph.wishTitle, hint: m.graph.wishHint },
    },
  }
}
