import type { ClauseItem } from "@/domain/problem"
import { format } from "@/i18n/locales"
import type { Messages } from "@/i18n/messages/en"

export function describeClause(m: Messages, clause: ClauseItem): string {
  const { ifNames, thenNames } = clause
  const ifs = ifNames.join(m.clause.and)
  const thens = thenNames.join(m.clause.or)
  if (ifNames.length > 0 && thenNames.length > 0) return format(m.clause.ifThen, { ifs, thens })
  if (ifNames.length === 1) return format(m.clause.mustBeOff, { name: ifs })
  if (ifNames.length > 1) return format(m.clause.notTogether, { names: ifNames.join(", ") })
  if (thenNames.length === 1) return format(m.clause.mustBeOn, { name: thens })
  if (thenNames.length > 1) return format(m.clause.atLeastOne, { names: thenNames.join(", ") })
  return m.clause.empty
}
