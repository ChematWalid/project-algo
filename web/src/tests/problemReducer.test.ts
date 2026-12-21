import { describe, expect, it } from "vitest"

import { workedExampleProblem } from "@/domain/examples"
import { nextServiceName, problemReducer } from "@/state/problemReducer"

describe("problem reducer", () => {
  it("renames a service everywhere it is used", () => {
    const problem = workedExampleProblem()
    const vpn = problem.services[1]
    const renamed = problemReducer(problem, { type: "renameService", id: vpn.id, name: "Tunnel" })
    expect(renamed.rules[0].ifNames).toEqual(["Tunnel"])
    expect(renamed.wishes[0].thenNames).toEqual(["Tunnel"])
  })

  it("refuses a name another service already has", () => {
    const problem = workedExampleProblem()
    const renamed = problemReducer(problem, { type: "renameService", id: problem.services[1].id, name: "IDS" })
    expect(renamed).toBe(problem)
  })

  it("removes a service and drops the clauses left empty", () => {
    const problem = workedExampleProblem()
    const removed = problemReducer(problem, { type: "removeService", id: problem.services[1].id })
    expect(removed.services).toHaveLength(3)
    expect(removed.rules[0].ifNames).toEqual([])
    expect(removed.rules[0].thenNames).toEqual(["Firewall"])
    expect(removed.wishes).toHaveLength(2)
  })

  it("adds a wish worth one point", () => {
    const added = problemReducer(workedExampleProblem(), { type: "addClause", kind: "wishes" })
    expect(added.wishes.at(-1)).toMatchObject({ ifNames: [], thenNames: [], points: 1 })
  })

  it("picks a free name for a new service", () => {
    expect(nextServiceName(workedExampleProblem())).toBe("S5")
  })

  it("splits one rule into several in the same place", () => {
    const problem = workedExampleProblem()
    const [first] = problem.rules
    const parts = [
      { ifNames: ["VPN"], thenNames: ["Firewall"] },
      { ifNames: ["IDS"], thenNames: ["Firewall"] },
    ]
    const next = problemReducer(problem, { type: "splitRule", id: first.id, parts })
    expect(next.rules).toHaveLength(problem.rules.length + 1)
    expect(next.rules[0]).toEqual({ id: first.id, ...parts[0] })
    expect(next.rules[1]).toMatchObject(parts[1])
    expect(next.rules[1].id).not.toBe(first.id)
  })
})
