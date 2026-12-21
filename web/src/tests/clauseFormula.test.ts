import { describe, expect, it } from "vitest"

import { currentWord, formatFormula, parseFormula } from "@/domain/clauseFormula"

const NAMES = ["A", "B", "C", "D", "Load balancer"]

function clausesOf(text: string) {
  const result = parseFormula(text, NAMES)
  return result.ok ? result.clauses : result
}

describe("clause formula", () => {
  it("reads one implication as one clause", () => {
    expect(clausesOf("A & B -> C | D")).toEqual([{ ifNames: ["A", "B"], thenNames: ["C", "D"] }])
  })

  it("binds ! before &, & before |, and | before ->", () => {
    expect(clausesOf("!A | B & C")).toEqual([
      { ifNames: ["A"], thenNames: ["B"] },
      { ifNames: ["A"], thenNames: ["C"] },
    ])
  })

  it("lets parentheses change the order", () => {
    expect(clausesOf("(!A | B) & C")).toEqual([
      { ifNames: ["A"], thenNames: ["B"] },
      { ifNames: [], thenNames: ["C"] },
    ])
  })

  it("splits an OR before the arrow into one clause per side", () => {
    expect(clausesOf("(A | B) -> C")).toEqual([
      { ifNames: ["A"], thenNames: ["C"] },
      { ifNames: ["B"], thenNames: ["C"] },
    ])
  })

  it("chains arrows from the right", () => {
    expect(clausesOf("A -> B -> C")).toEqual([{ ifNames: ["A", "B"], thenNames: ["C"] }])
  })

  it("pushes negation inside with De Morgan", () => {
    expect(clausesOf("!(A & B)")).toEqual([{ ifNames: ["A", "B"], thenNames: [] }])
    expect(clausesOf("!(A | B)")).toEqual([
      { ifNames: ["A"], thenNames: [] },
      { ifNames: ["B"], thenNames: [] },
    ])
  })

  it("accepts logic symbols, any letter case and names with spaces", () => {
    expect(clausesOf("a ∧ ¬b → load BALANCER")).toEqual([{ ifNames: ["A"], thenNames: ["B", "Load balancer"] }])
  })

  it("drops clauses that are always true", () => {
    expect(clausesOf("(A -> A) & B")).toEqual([{ ifNames: [], thenNames: ["B"] }])
    expect(parseFormula("A | !A", NAMES)).toEqual({ ok: false, error: "alwaysTrue" })
  })

})

describe("clause formula errors and writing", () => {
  it("explains what is wrong", () => {
    expect(parseFormula("", NAMES)).toEqual({ ok: false, error: "empty" })
    expect(parseFormula("A &", NAMES)).toEqual({ ok: false, error: "missingName" })
    expect(parseFormula("(A | B", NAMES)).toEqual({ ok: false, error: "missingClose" })
    expect(parseFormula("A | B)", NAMES)).toEqual({ ok: false, error: "unexpectedClose" })
    expect(parseFormula("A (B)", NAMES)).toEqual({ ok: false, error: "missingOperator" })
    expect(parseFormula("A -> E", NAMES)).toEqual({ ok: false, error: "unknownName", name: "E" })
  })

  it("refuses formulas that grow too many clauses", () => {
    expect(parseFormula("(A & B) | (C & D) | (A & C) | (B & D) | (A & D)", NAMES)).toEqual({ ok: false, error: "tooComplex" })
  })

  it("writes back what it reads", () => {
    const cases = [
      { ifNames: ["A", "B"], thenNames: ["C", "D"] },
      { ifNames: [], thenNames: ["C"] },
      { ifNames: ["A"], thenNames: [] },
      { ifNames: ["A", "B"], thenNames: [] },
    ]
    for (const clause of cases) expect(clausesOf(formatFormula(clause))).toEqual([clause])
  })

  it("finds the name being typed", () => {
    expect(currentWord("(A & B) -> Lo")).toBe("Lo")
    expect(currentWord("!(")).toBe("")
  })
})
