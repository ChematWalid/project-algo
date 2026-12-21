import { describe, expect, it } from "vitest"

import { describeClause } from "@/i18n/describeClause"
import { en } from "@/i18n/messages/en"
import { fr } from "@/i18n/messages/fr"

const clause = (ifNames: string[], thenNames: string[]) => ({ id: "x", ifNames, thenNames })

describe("clause description", () => {
  it("reads each rule shape in plain words", () => {
    expect(describeClause(en, clause(["VPN"], ["Firewall"]))).toBe("If VPN is on, Firewall must be on")
    expect(describeClause(en, clause(["A", "B"], ["C", "D"]))).toBe("If A and B are all on, at least one of C or D must be on")
    expect(describeClause(en, clause(["A", "B"], []))).toBe("A and B can't both be on")
    expect(describeClause(en, clause(["A", "B", "C"], []))).toBe("A, B and C can't all be on at once")
    expect(describeClause(en, clause([], ["A", "B"]))).toBe("At least one of A or B must be on")
    expect(describeClause(en, clause([], ["A"]))).toBe("A must be on")
    expect(describeClause(en, clause(["A"], []))).toBe("A must stay off")
  })

  it("speaks French", () => {
    expect(describeClause(fr, clause(["VPN", "IDS"], ["Firewall"]))).toBe("Si VPN et IDS sont tous activés, Firewall doit être activé")
    expect(describeClause(fr, clause(["S2", "S5"], []))).toBe("S2 et S5 ne peuvent pas être activés ensemble")
  })
})
