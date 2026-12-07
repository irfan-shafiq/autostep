import { BaseEdge, useInternalNode, type Edge, type EdgeProps } from '@xyflow/react'
import { edgeGeometry } from './edgePath'
import { STATE_SIZE, type TransitionEdgeData } from './toFlow'

/** Centre of a state circle on the canvas. */
function useCentre(id: string) {
  const node = useInternalNode(id)
  if (!node) return null
  const { x, y } = node.internals.positionAbsolute
  return { x: x + (node.measured.width ?? STATE_SIZE) / 2, y: y + (node.measured.height ?? STATE_SIZE) / 2 }
}

/** A transition arrow: straight, curved or a self-loop, depending on its shape in the code. */
export function TransitionEdge({ id, source, target, label, data, markerEnd }: EdgeProps<Edge<TransitionEdgeData>>) {
  const from = useCentre(source)
  const to = useCentre(target)
  if (!from || !to) return null

  const { path, labelX, labelY } = edgeGeometry(from, to, STATE_SIZE / 2, data?.shape)

  return (
    <BaseEdge
      id={id}
      path={path}
      markerEnd={markerEnd}
      label={label}
      labelX={labelX}
      labelY={labelY}
      style={{ stroke: '#334155', strokeWidth: 1.5 }}
      labelStyle={{ fontSize: 14, fontWeight: 600, fill: '#0f172a' }}
      labelBgStyle={{ fill: '#ffffff' }}
      labelBgPadding={[4, 2]}
    />
  )
}
