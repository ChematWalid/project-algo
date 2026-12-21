import { describe, expect, it } from "vitest"

import { CLAUSE_SIZE, HEADER_HEIGHT, ROW_GAP, stackNearLinks } from "@/components/graph/columnLayout"
import { isClauseMet } from "@/domain/clauseStatus"

const clause = (ifNames: string[], thenNames: string[]) => ({ id: "x", ifNames, thenNames })

describe("problem graph", () => {
  it("puts a card level with the services it links, without overlaps", () => {
    const step = CLAUSE_SIZE.height + ROW_GAP
    expect(stackNearLinks([[300], [100, 300], [200]])).toEqual([200 + 2 * step, 200, 200 + step])
    expect(stackNearLinks([[]])).toEqual([HEADER_HEIGHT])
  })

  it("tells if a rule or wish holds for the chosen services", () => {
    const on = new Set(["IDS", "Backup"])
    expect(isClauseMet(clause(["VPN"], ["Firewall"]), on)).toBe(true)
    expect(isClauseMet(clause(["IDS"], ["Firewall"]), on)).toBe(false)
    expect(isClauseMet(clause(["IDS", "Backup"], []), on)).toBe(false)
    expect(isClauseMet(clause([], ["VPN", "IDS"]), on)).toBe(true)
  })
})
