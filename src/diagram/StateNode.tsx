import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import type { StateNodeData } from './toFlow'

/** Invisible handles in the middle: TransitionEdge works out the real start/end points itself. */
const hiddenHandle = { opacity: 0, top: '50%', left: '50%', width: 1, height: 1, border: 0 }

/** A state: a circle, a double ring if accepting, and an incoming arrow if it's the start state. */
export function StateNode({ data }: NodeProps<Node<StateNodeData>>) {
  return (
    <div className={`state-node${data.accept ? ' accept' : ''}`}>
      {data.start && (
        <svg className="start-arrow" width="34" height="14" viewBox="0 0 34 14" aria-hidden="true">
          <line x1="0" y1="7" x2="26" y2="7" stroke="#334155" strokeWidth="2" />
          <path d="M 24 2 L 33 7 L 24 12 Z" fill="#334155" />
        </svg>
      )}
      {data.label}
      <Handle type="target" position={Position.Top} style={hiddenHandle} isConnectable={false} />
      <Handle type="source" position={Position.Top} style={hiddenHandle} isConnectable={false} />
    </div>
  )
}
