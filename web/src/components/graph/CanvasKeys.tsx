import { useReactFlow } from "@xyflow/react"
import { useEffect, type RefObject } from "react"

const PAN_STEP = 60
const PAN_DIRECTIONS: Record<string, [number, number]> = {
  ArrowLeft: [1, 0],
  ArrowRight: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
}
const OWN_FOCUS = "button, input, a, .react-flow__node"

type CanvasKeysProps = { region: RefObject<HTMLElement | null>; pans: boolean }

export function CanvasKeys({ region, pans }: CanvasKeysProps) {
  const flow = useReactFlow()
  useEffect(() => {
    const element = region.current
    if (!element) return
    const focusCanvas = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest(OWN_FOCUS)) element.focus({ preventScroll: true })
    }
    const pan = (event: KeyboardEvent) => {
      const direction = PAN_DIRECTIONS[event.key]
      if (!pans || !direction || event.target !== element) return
      event.preventDefault()
      const step = event.shiftKey ? PAN_STEP * 4 : PAN_STEP
      const { x, y, zoom } = flow.getViewport()
      void flow.setViewport({ x: x + direction[0] * step, y: y + direction[1] * step, zoom })
    }
    element.addEventListener("pointerdown", focusCanvas, true)
    element.addEventListener("keydown", pan)
    return () => {
      element.removeEventListener("pointerdown", focusCanvas, true)
      element.removeEventListener("keydown", pan)
    }
  }, [region, flow, pans])
  return null
}
