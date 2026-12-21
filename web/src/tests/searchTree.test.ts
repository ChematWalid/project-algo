import { describe, expect, it } from "vitest"

import { layoutTree } from "@/components/tree/layoutTree"
import { bestUpTo, depthOf } from "@/components/tree/treeModel"
import type { TreeNodeData } from "@/solver/solverTypes"

const node = (parent: number, outcome: TreeNodeData["outcome"], ceiling = 0, best = -1): TreeNodeData => ({
  parent,
  service: parent < 0 ? -1 : 0,
  enabled: true,
  cost: 0,
  points: 0,
  ceiling,
  best,
  outcome,
})

const tree = [node(-1, "explored", 9), node(0, "best", 5), node(0, "best", 7, 5), node(0, "bound", 4, 7)]

describe("search tree", () => {
  it("puts children left to right in visit order under their parent", () => {
    const positions = layoutTree(tree.slice(0, 3), 100, 50)
    expect(positions[1]).toEqual({ x: 0, y: 50 })
    expect(positions[2]).toEqual({ x: 100, y: 50 })
    expect(positions[0]).toEqual({ x: 50, y: 0 })
  })

  it("tracks the best answer found up to a step", () => {
    expect(bestUpTo(tree, 1)).toBeNull()
    expect(bestUpTo(tree, 2)).toBe(5)
    expect(bestUpTo(tree, 4)).toBe(7)
  })

  it("starts from a given best when Johnson ran first", () => {
    expect(bestUpTo([node(-1, "explored", 9, 13)], 1)).toBe(13)
  })

  it("measures depth", () => {
    expect(depthOf(tree, 3)).toBe(1)
  })
})
