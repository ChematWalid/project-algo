import { Background, Controls, ReactFlow, type Edge, type Node, type NodeTypes } from "@xyflow/react"
import "@xyflow/react/dist/style.css"

type FlowCanvasProps<N extends Node> = {
  nodes: N[]
  edges: Edge[]
  nodeTypes: NodeTypes
  label: string
  className?: string
}

export function FlowCanvas<N extends Node>({ nodes, edges, nodeTypes, label, className }: FlowCanvasProps<N>) {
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
      >
        <Background gap={20} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </section>
  )
}
