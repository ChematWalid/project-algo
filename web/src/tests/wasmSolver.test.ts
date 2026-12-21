import { describe, expect, it } from "vitest"

import workedExample from "@/data/workedExample.json"
import createSolverModule from "@/solver/generated/rsd_web.mjs"
import type { SolverAnswer, SolverFailure } from "@/solver/solverTypes"

const input = JSON.stringify(workedExample)

describe("WebAssembly solver", async () => {
  const solver = await createSolverModule()
  const solve = (algorithm: string, withTree = false) => JSON.parse(solver.solve(input, algorithm, withTree)) as SolverAnswer | SolverFailure

  it("finds the optimum of the worked example", () => {
    expect(solve("bnb")).toMatchObject({ ok: true, found: true, points: 13, cost: 105, enabled: ["IDS", "Backup"] })
  })

  it("returns the 17-node tree with its outcomes", () => {
    const answer = solve("bnb", true)
    if (!answer.ok) throw new Error(answer.error)
    expect(answer.tree).toHaveLength(17)
    expect(answer.tree.filter((node) => node.outcome === "bound")).toHaveLength(4)
    expect(answer.tree.filter((node) => node.outcome === "best").map((node) => node.points)).toEqual([12, 13])
  })

  it("lets greedy miss the optimum", () => {
    expect(solve("greedy")).toMatchObject({ ok: true, points: 12 })
  })

  it("accepts rules that carry their formula", () => {
    const withFormula = { ...workedExample, rules: workedExample.rules.map((rule) => ({ ...rule, formula: "VPN -> Firewall" })) }
    expect(JSON.parse(solver.solve(JSON.stringify(withFormula), "bnb", false))).toMatchObject({ ok: true, points: 13 })
  })

  it("reports a bad instance instead of crashing", () => {
    const failure = JSON.parse(solver.solve('{"budget":1}', "bnb", false)) as SolverFailure
    expect(failure.ok).toBe(false)
  })
})
