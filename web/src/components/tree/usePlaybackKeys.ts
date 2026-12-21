import { useEffect, type RefObject } from "react"

import { keyTargetOf, playbackActionFor, type PlaybackAction } from "@/components/tree/playbackKeys"

export function usePlaybackKeys(region: RefObject<HTMLElement | null>, actions: Record<PlaybackAction, () => void>) {
  useEffect(() => {
    const element = region.current
    if (!element) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.target instanceof Element)) return
      const action = playbackActionFor(event.key, keyTargetOf(event.target))
      if (!action) return
      event.preventDefault()
      actions[action]()
    }
    element.addEventListener("keydown", onKeyDown)
    return () => element.removeEventListener("keydown", onKeyDown)
  }, [region, actions])
}
