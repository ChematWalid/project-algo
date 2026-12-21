export const TAB_IDS = ["problem", "graph", "solve", "compare", "tree"] as const

export type TabId = (typeof TAB_IDS)[number]

export const DEFAULT_TAB: TabId = "problem"

function isTabId(value: string): value is TabId {
  return (TAB_IDS as readonly string[]).includes(value)
}

export function tabFromPath(pathname: string, base: string): TabId | null {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname
  const segment = rest.replace(/^\/+|\/+$/g, "")
  return isTabId(segment) ? segment : null
}

export function pathForTab(tab: TabId, base: string): string {
  return `${base.replace(/\/+$/, "")}/${tab}`
}
