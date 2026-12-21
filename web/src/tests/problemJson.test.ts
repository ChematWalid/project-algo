import { describe, expect, it } from "vitest"

import workedExample from "@/data/workedExample.json"
import { problemFromText, problemToJson } from "@/domain/problemJson"

describe("problem JSON", () => {
  it("reads the worked example and writes the same JSON back", () => {
    const result = problemFromText(JSON.stringify(workedExample))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.problem.services.map((service) => service.name)).toEqual(["Firewall", "VPN", "IDS", "Backup"])
    expect(problemToJson(result.problem)).toEqual(workedExample)
  })

  it("rejects a negative cost with a message naming the service", () => {
    const result = problemFromText('{"budget":1,"services":{"A":-1},"rules":[],"wishes":[]}')
    expect(result).toEqual({ ok: false, error: "the cost of A must be a whole number of at least 0" })
  })

  it("rejects text that is not JSON", () => {
    expect(problemFromText("{nope").ok).toBe(false)
  })

  it("rejects a wish without points", () => {
    const result = problemFromText('{"budget":1,"services":{"A":1},"rules":[],"wishes":[{"then":["A"]}]}')
    expect(result.ok).toBe(false)
  })
})
