import { Background, Controls, Panel, ReactFlow, type Edge, type Node, type NodeTypes } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { RotateCcwIcon } from "lucide-react"
import type { ReactNode } from "react"

import { useDraggableNodes } from "@/components/graph/useDraggableNodes"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n/I18nProvider"

type FlowCanvasProps<N extends Node> = {
  nodes: N[]
  edges: Edge[]
  nodeTypes: NodeTypes
  label: string
  className?: string
  children?: ReactNode
}

export function FlowCanvas<N extends Node>({ nodes, edges, nodeTypes, label, className, children }: FlowCanvasProps<N>) {
  const { m } = useI18n()
  const draggable = useDraggableNodes(nodes)
  const ariaLabels = {
    "controls.ariaLabel": m.graph.controls,
    "controls.zoomIn.ariaLabel": m.graph.zoomIn,
    "controls.zoomOut.ariaLabel": m.graph.zoomOut,
    "controls.fitView.ariaLabel": m.graph.fitView,
  }
  return (
    <section aria-label={label} className={className ?? "h-[32rem] overflow-hidden rounded-lg border border-border"}>
      <ReactFlow
        nodes={draggable.nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={draggable.onNodesChange}
        fitView
        fitViewOptions={{ includeHiddenNodes: true, padding: 0.15, maxZoom: 1 }}
        minZoom={0.1}
        nodesConnectable={false}
        elementsSelectable={false}
        proOptions={{ hideAttribution: true }}
        ariaLabelConfig={ariaLabels}
      >
        <Background gap={20} size={1} />
        <Controls showInteractive={false} />
        <Panel position="top-right" className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">{m.graph.dragHint}</span>
          {draggable.hasMoved && (
            <Button variant="outline" size="sm" onClick={draggable.resetLayout}>
              <RotateCcwIcon aria-hidden />
              {m.graph.resetLayout}
            </Button>
          )}
        </Panel>
        {children}
      </ReactFlow>
    </section>
  )
}
