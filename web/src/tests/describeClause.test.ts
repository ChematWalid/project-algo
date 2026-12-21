import { describe, expect, it } from "vitest"

import { describeClause } from "@/i18n/describeClause"
import { en } from "@/i18n/messages/en"
import { fr } from "@/i18n/messages/fr"

const clause = (ifNames: string[], thenNames: string[]) => ({ id: "x", ifNames, thenNames })

describe("clause description", () => {
  it("reads each rule shape in plain words", () => {
    expect(describeClause(en, clause(["VPN"], ["Firewall"]))).toBe("If VPN then Firewall")
    expect(describeClause(en, clause(["A", "B"], []))).toBe("Not all of A, B together")
    expect(describeClause(en, clause([], ["A", "B"]))).toBe("At least one of A, B")
    expect(describeClause(en, clause([], ["A"]))).toBe("A must be on")
    expect(describeClause(en, clause(["A"], []))).toBe("A must stay off")
  })

  it("speaks French", () => {
    expect(describeClause(fr, clause(["VPN", "IDS"], ["Firewall"]))).toBe("Si VPN et IDS alors Firewall")
  })
})
