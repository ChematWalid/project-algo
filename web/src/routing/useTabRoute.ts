import { useEffect, useState } from "react"

import { DEFAULT_TAB, pathForTab, tabFromPath, type TabId } from "@/routing/tabRoute"

const BASE = import.meta.env.BASE_URL

function currentTab(): TabId {
  return tabFromPath(window.location.pathname, BASE) ?? DEFAULT_TAB
}

export function useTabRoute() {
  const [tab, setTab] = useState<TabId>(currentTab)

  useEffect(() => {
    if (tabFromPath(window.location.pathname, BASE) === null) {
      window.history.replaceState(null, "", pathForTab(DEFAULT_TAB, BASE) + window.location.search)
    }
    const onPopState = () => setTab(currentTab())
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const openTab = (next: TabId) => {
    if (next === tab) return
    window.history.pushState(null, "", pathForTab(next, BASE))
    setTab(next)
  }

  return { tab, openTab }
}
