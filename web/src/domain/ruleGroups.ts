import type { ClauseItem } from "@/domain/problem"

export type RuleGroup = { id: string; formula?: string; clauses: ClauseItem[] }

function continuesGroup(group: RuleGroup | undefined, rule: ClauseItem): group is RuleGroup {
  return group !== undefined && group.formula !== undefined && group.formula === rule.formula
}

export function groupRules(rules: ClauseItem[]): RuleGroup[] {
  const groups: RuleGroup[] = []
  for (const rule of rules) {
    const last = groups.at(-1)
    if (continuesGroup(last, rule)) last.clauses.push(rule)
    else groups.push({ id: rule.id, formula: rule.formula, clauses: [rule] })
  }
  return groups
}

export function flattenGroups(groups: RuleGroup[]): ClauseItem[] {
  return groups.flatMap((group) => group.clauses)
}
