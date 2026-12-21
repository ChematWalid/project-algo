import { describe, expect, it } from "vitest"

import { problemToJson } from "@/domain/problemJson"
import { randomProblem } from "@/domain/randomProblem"

describe("random problem", () => {
  it("gives the same problem for the same seed", () => {
    expect(problemToJson(randomProblem({ serviceCount: 12, seed: 7 }))).toEqual(problemToJson(randomProblem({ serviceCount: 12, seed: 7 })))
  })

  it("only names services that exist", () => {
    const problem = randomProblem({ serviceCount: 20, seed: 3 })
    const names = new Set(problem.services.map((service) => service.name))
    const used = [...problem.rules, ...problem.wishes].flatMap((clause) => [...clause.ifNames, ...clause.thenNames])
    expect(used.every((name) => names.has(name))).toBe(true)
  })

  it("keeps a single service problem free of rules", () => {
    expect(randomProblem({ serviceCount: 1, seed: 1 }).rules).toEqual([])
  })
})
