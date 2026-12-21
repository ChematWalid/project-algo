import { describe, expect, it } from "vitest"

import { parseFormula } from "@/domain/clauseFormula"
import { workedExampleProblem } from "@/domain/examples"
import { printFormula, renameInFormula } from "@/domain/formulaText"
import { readFormula } from "@/domain/formulaSyntax"
import { problemFromText, problemToText } from "@/domain/problemJson"
import { groupRules } from "@/domain/ruleGroups"
import { problemReducer } from "@/state/problemReducer"

const FORMULA = "VPN -> Firewall & IDS"

function withFormulaRule() {
  const problem = workedExampleProblem()
  const parsed = parseFormula(FORMULA, problem.services.map((service) => service.name))
  if (!parsed.ok) throw new Error("the test formula must read")
  return problemReducer(problem, { type: "setRuleFormula", id: problem.rules[0].id, formula: FORMULA, parts: parsed.clauses })
}

describe("formula rules", () => {
  it("keep several clauses under one rule", () => {
    const problem = withFormulaRule()
    expect(problem.rules).toHaveLength(2)
    expect(groupRules(problem.rules)).toHaveLength(1)
    expect(groupRules(problem.rules)[0].formula).toBe(FORMULA)
  })

  it("are removed as a whole", () => {
    const problem = withFormulaRule()
    expect(problemReducer(problem, { type: "removeClause", kind: "rules", id: problem.rules[0].id }).rules).toEqual([])
  })

  it("follow a service rename", () => {
    const problem = withFormulaRule()
    const ids = problem.services.find((service) => service.name === "IDS")?.id ?? ""
    const renamed = problemReducer(problem, { type: "renameService", id: ids, name: "Sensor" })
    expect(groupRules(renamed.rules)[0].formula).toBe("VPN -> Firewall & Sensor")
  })

  it("fall back to separate clauses when a service they use is removed", () => {
    const problem = withFormulaRule()
    const ids = problem.services.find((service) => service.name === "IDS")?.id ?? ""
    const rules = problemReducer(problem, { type: "removeService", id: ids }).rules
    expect(rules.every((rule) => rule.formula === undefined)).toBe(true)
  })

  it("survive a JSON round trip", () => {
    const problem = withFormulaRule()
    const read = problemFromText(problemToText(problem))
    expect(read.ok && groupRules(read.problem.rules).map((group) => group.formula)).toEqual([FORMULA])
  })
})

describe("formula printing", () => {
  const names = ["A", "B", "C"]
  const print = (text: string) => printFormula(readFormula(text, names))

  it("adds parentheses only where they are needed", () => {
    expect(print("(A | B) & C")).toBe("(A | B) & C")
    expect(print("A | (B & C)")).toBe("A | B & C")
    expect(print("(A -> B) -> C")).toBe("(A -> B) -> C")
    expect(print("A -> (B -> C)")).toBe("A -> B -> C")
    expect(print("!(A & B)")).toBe("!(A & B)")
  })

  it("renames a service inside a formula", () => {
    expect(renameInFormula("!(A & B) | C", "B", "D", names)).toBe("!(A & D) | C")
  })
})
