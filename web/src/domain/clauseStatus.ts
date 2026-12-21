import type { ClauseItem } from "@/domain/problem"

export function isClauseMet(clause: ClauseItem, enabled: Set<string>): boolean {
  return clause.ifNames.some((name) => !enabled.has(name)) || clause.thenNames.some((name) => enabled.has(name))
}
