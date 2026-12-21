import type { ClauseItem } from "@/domain/problem"
import { format } from "@/i18n/locales"
import type { Messages } from "@/i18n/messages/en"

function list(names: string[], word: string): string {
  if (names.length <= 1) return names.join("")
  return `${names.slice(0, -1).join(", ")}${word}${names[names.length - 1]}`
}

function condition(m: Messages, ifNames: string[]): string {
  if (ifNames.length === 1) return format(m.clause.ifOne, { name: ifNames[0] })
  return format(m.clause.ifMany, { names: list(ifNames, m.clause.and) })
}

function demand(m: Messages, thenNames: string[]): string {
  if (thenNames.length === 1) return format(m.clause.thenOne, { name: thenNames[0] })
  return format(m.clause.thenMany, { names: list(thenNames, m.clause.or) })
}

export function describeClause(m: Messages, clause: ClauseItem): string {
  const { ifNames, thenNames } = clause
  if (ifNames.length > 0 && thenNames.length > 0) return `${condition(m, ifNames)}, ${demand(m, thenNames)}`
  if (ifNames.length === 1) return format(m.clause.mustBeOff, { name: ifNames[0] })
  if (ifNames.length === 2) return format(m.clause.notBoth, { names: list(ifNames, m.clause.and) })
  if (ifNames.length > 2) return format(m.clause.notAll, { names: list(ifNames, m.clause.and) })
  if (thenNames.length === 1) return format(m.clause.mustBeOn, { name: thenNames[0] })
  if (thenNames.length > 1) return format(m.clause.atLeastOne, { names: list(thenNames, m.clause.or) })
  return m.clause.empty
}
