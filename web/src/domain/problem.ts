export type ServiceItem = {
  id: string
  name: string
  cost: number
}

export type ClauseItem = {
  id: string
  ifNames: string[]
  thenNames: string[]
  formula?: string
}

export type ClauseInputMode = "pickers" | "formula"

export type WishItem = ClauseItem & {
  points: number
}

export type Problem = {
  budget: number
  services: ServiceItem[]
  rules: ClauseItem[]
  wishes: WishItem[]
}

export type ClauseKind = "rules" | "wishes"

export function createId(): string {
  return crypto.randomUUID()
}

export function clauseNames(clause: ClauseItem): string[] {
  return [...clause.ifNames, ...clause.thenNames]
}

export function isEmptyClause(clause: ClauseItem): boolean {
  return clause.ifNames.length === 0 && clause.thenNames.length === 0
}
