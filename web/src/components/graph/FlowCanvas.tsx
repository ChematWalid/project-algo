import { Background, Controls, ReactFlow, type Edge, type Node, type NodeTypes } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import type { ReactNode } from "react"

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
  const ariaLabels = {
    "controls.ariaLabel": m.graph.controls,
    "controls.zoomIn.ariaLabel": m.graph.zoomIn,
    "controls.zoomOut.ariaLabel": m.graph.zoomOut,
    "controls.fitView.ariaLabel": m.graph.fitView,
  }
  return (
    <section aria-label={label} className={className ?? "h-[32rem] overflow-hidden rounded-lg border border-border"}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ includeHiddenNodes: true, padding: 0.15, maxZoom: 1 }}
        minZoom={0.1}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        proOptions={{ hideAttribution: true }}
        ariaLabelConfig={ariaLabels}
      >
        <Background gap={20} size={1} />
        <Controls showInteractive={false} />
        {children}
      </ReactFlow>
    </section>
  )
}
