import { useState } from "react"

export const PAGE_SIZE = 25

export function useVisibleCount(total: number) {
  const [visible, setVisible] = useState(PAGE_SIZE)
  const shown = Math.min(visible, total)
  return { shown, hidden: total - shown, showMore: () => setVisible((count) => count + PAGE_SIZE) }
}
