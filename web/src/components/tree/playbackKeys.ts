export type PlaybackAction = "back" | "forward" | "restart" | "end" | "togglePlay"
export type KeyTarget = "field" | "button" | "other"

const ACTIONS: Record<string, PlaybackAction> = {
  ArrowLeft: "back",
  ArrowRight: "forward",
  Home: "restart",
  End: "end",
  " ": "togglePlay",
}

const FIELDS = "input, textarea, select, [role=slider], [role=listbox], [role=menu]"

export function keyTargetOf(element: Element): KeyTarget {
  if (element.closest(FIELDS)) return "field"
  return element.closest("button") ? "button" : "other"
}

export function playbackActionFor(key: string, target: KeyTarget): PlaybackAction | null {
  if (target === "field") return null
  if (key === " " && target === "button") return null
  return ACTIONS[key] ?? null
}
