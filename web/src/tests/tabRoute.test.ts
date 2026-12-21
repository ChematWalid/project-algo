import { describe, expect, it } from "vitest"

import { pathForTab, tabFromPath } from "@/routing/tabRoute"

describe("tab routes", () => {
  it("reads the tab from the path at the site root", () => {
    expect(tabFromPath("/solve", "/")).toBe("solve")
    expect(tabFromPath("/tree/", "/")).toBe("tree")
  })

  it("reads the tab under a sub-folder", () => {
    expect(tabFromPath("/project-algo/compare", "/project-algo/")).toBe("compare")
  })

  it("gives nothing for the root or an unknown path", () => {
    expect(tabFromPath("/", "/")).toBeNull()
    expect(tabFromPath("/project-algo/", "/project-algo/")).toBeNull()
    expect(tabFromPath("/nope", "/")).toBeNull()
  })

  it("builds the path for a tab", () => {
    expect(pathForTab("graph", "/")).toBe("/graph")
    expect(pathForTab("graph", "/project-algo/")).toBe("/project-algo/graph")
  })
})
