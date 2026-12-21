import { describe, expect, it } from "vitest"

import { playbackActionFor } from "@/components/tree/playbackKeys"

describe("playback keys", () => {
  it("maps the arrow, Home, End and Space keys", () => {
    expect(playbackActionFor("ArrowLeft", "other")).toBe("back")
    expect(playbackActionFor("ArrowRight", "other")).toBe("forward")
    expect(playbackActionFor("Home", "other")).toBe("restart")
    expect(playbackActionFor("End", "other")).toBe("end")
    expect(playbackActionFor(" ", "other")).toBe("togglePlay")
    expect(playbackActionFor("a", "other")).toBeNull()
  })

  it("leaves keys to fields and Space to buttons", () => {
    expect(playbackActionFor("ArrowRight", "field")).toBeNull()
    expect(playbackActionFor(" ", "button")).toBeNull()
    expect(playbackActionFor("ArrowRight", "button")).toBe("forward")
  })
})
