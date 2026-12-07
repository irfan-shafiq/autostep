import { Background, BackgroundVariant, Controls, ReactFlow, type EdgeTypes, type NodeTypes } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useMemo } from 'react'
import type { Automaton } from '../automaton/model'
import { StateNode } from '../diagram/StateNode'
import { toFlow } from '../diagram/toFlow'
import { TransitionEdge } from '../diagram/TransitionEdge'

// Defined outside the component so React Flow doesn't see "new" types on every render.
const nodeTypes: NodeTypes = { state: StateNode }
const edgeTypes: EdgeTypes = { transition: TransitionEdge }

/** The live diagram: an infinite, zoomable, pannable canvas (React Flow). */
export function Diagram({ automaton }: { automaton: Automaton }) {
  const { nodes, edges } = useMemo(() => toFlow(automaton), [automaton])

  return (
    <div className="diagram">
      {/* key: re-fit the view whenever states are added or removed */}
      <ReactFlow
        key={nodes.length}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        fitView
        fitViewOptions={{ padding: '70px', maxZoom: 1.2 }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
