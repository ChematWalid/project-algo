import { Background, Controls, Panel, ReactFlow, type Edge, type Node, type NodeTypes } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { RotateCcwIcon } from "lucide-react"
import { useRef, type ReactNode } from "react"

import { CanvasKeys } from "@/components/graph/CanvasKeys"
import { useDraggableNodes } from "@/components/graph/useDraggableNodes"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n/I18nProvider"
import { format } from "@/i18n/locales"

type FlowCanvasProps<N extends Node> = {
  nodes: N[]
  edges: Edge[]
  nodeTypes: NodeTypes
  label: string
  className?: string
  children?: ReactNode
  arrowsMoveNodes?: boolean
  hint?: string
}

export function FlowCanvas<N extends Node>({ nodes, edges, nodeTypes, label, className, children, arrowsMoveNodes = true, hint }: FlowCanvasProps<N>) {
  const { m } = useI18n()
  const draggable = useDraggableNodes(nodes)
  const region = useRef<HTMLElement>(null)
  const ariaLabels = {
    "controls.ariaLabel": m.graph.controls,
    "controls.zoomIn.ariaLabel": m.graph.zoomIn,
    "controls.zoomOut.ariaLabel": m.graph.zoomOut,
    "controls.fitView.ariaLabel": m.graph.fitView,
    "node.a11yDescription.default": m.graph.keyboardMove,
    "node.a11yDescription.keyboardDisabled": m.graph.keyboardFocus,
    "node.a11yDescription.ariaLiveMessage": ({ direction }: { direction: string }) => format(m.graph.moved, { direction: m.graph.directions[direction as keyof typeof m.graph.directions] ?? direction }),
  }
  return (
    <section ref={region} tabIndex={-1} aria-label={label} className={className ?? "h-[32rem] overflow-hidden rounded-lg border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring"}>
      <ReactFlow
        nodes={draggable.nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={draggable.onNodesChange}
        fitView
        fitViewOptions={{ includeHiddenNodes: true, padding: 0.15, maxZoom: 1 }}
        minZoom={0.1}
        nodesConnectable={false}
        elementsSelectable={arrowsMoveNodes}
        deleteKeyCode={null}
        proOptions={{ hideAttribution: true }}
        ariaLabelConfig={ariaLabels}
      >
        <Background gap={20} size={1} />
        <Controls showInteractive={false} />
        <Panel position="top-right" className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">{hint ?? m.graph.dragHint}</span>
          {draggable.hasMoved && (
            <Button variant="outline" size="sm" onClick={draggable.resetLayout}>
              <RotateCcwIcon aria-hidden />
              {m.graph.resetLayout}
            </Button>
          )}
        </Panel>
        <CanvasKeys region={region} pans={arrowsMoveNodes} />
        {children}
      </ReactFlow>
    </section>
  )
}
