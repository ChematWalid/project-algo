import { useReactFlow, useViewportStore, type XYPosition } from "@xyflow/react"
import { useEffect } from "react"

const READABLE_ZOOM = 0.6
const MARGIN = 24

type FollowNodeProps = { center: XYPosition | null }

export function FollowNode({ center }: FollowNodeProps) {
  const flow = useReactFlow()
  const width = useViewportStore((state) => state.width)
  const height = useViewportStore((state) => state.height)

  const ready = flow.viewportInitialized && width > 0

  useEffect(() => {
    if (!center || !ready) return
    const { x, y, zoom } = flow.getViewport()
    const screenX = center.x * zoom + x
    const screenY = center.y * zoom + y
    const inView = screenX > MARGIN && screenX < width - MARGIN && screenY > MARGIN && screenY < height - MARGIN
    if (inView && zoom >= READABLE_ZOOM) return
    void flow.setCenter(center.x, center.y, { zoom: Math.max(zoom, READABLE_ZOOM), duration: 200 })
  }, [center, flow, ready, width, height])

  return null
}
