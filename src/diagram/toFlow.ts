import { MarkerType, type Edge, type Node } from '@xyflow/react'
import type { ArrowShape, Automaton, Transition } from '../automaton/model'

/** How many screen pixels one grid unit in the code (`at 1,1`) is worth. */
const GRID = 140
/** Diameter of a state circle in pixels. */
export const STATE_SIZE = 56

export interface StateNodeData extends Record<string, unknown> {
  label: string
  start: boolean
  accept: boolean
}

export interface TransitionEdgeData extends Record<string, unknown> {
  shape?: ArrowShape
}

const shapeKey = (s?: ArrowShape) => (!s || s.kind === 'straight' ? 'straight' : `${s.kind}-${s.side}`)
const pairKey = (from: string, to: string) => `${from}\u0000${to}`

/**
 * Turns an Automaton into React Flow nodes and edges.
 * - States without `at x,y` (e.g. in a DFA answer) are placed round a circle,
 *   so a straight arrow never passes through another state.
 * - Arrows both ways between two states with no shape given are curved, so they don't overlap.
 * - Transitions with the same two states AND the same shape are merged into one arrow labelled "a, b".
 * The arrow itself is drawn by `TransitionEdge` and the circle by `StateNode`.
 */
export function toFlow(a: Automaton): { nodes: Node<StateNodeData>[]; edges: Edge<TransitionEdgeData>[] } {
  const unplaced = a.states.filter((s) => s.x === undefined || s.y === undefined)
  const radius = Math.max(0.8, unplaced.length / 6)
  const autoPosition = (id: string) => {
    const k = unplaced.findIndex((s) => s.id === id)
    const angle = Math.PI + (2 * Math.PI * k) / unplaced.length
    return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
  }

  const nodes: Node<StateNodeData>[] = a.states.map((s) => {
    const p = s.x === undefined || s.y === undefined ? autoPosition(s.id) : { x: s.x, y: s.y }
    return {
      id: s.id,
      type: 'state',
      // y is flipped so that "up" in the code is up on screen.
      position: { x: p.x * GRID, y: -p.y * GRID },
      data: { label: s.id, start: !!s.start, accept: !!s.accept },
      width: STATE_SIZE,
      height: STATE_SIZE,
    }
  })

  const pairs = new Set(a.transitions.map((t) => pairKey(t.from, t.to)))
  const shapeOf = (t: Transition): ArrowShape | undefined => {
    const twoWay = t.from !== t.to && pairs.has(pairKey(t.to, t.from))
    return !t.shape && twoWay ? { kind: 'curve', side: 'left' } : t.shape
  }

  const merged = new Map<string, { from: string; to: string; shape?: ArrowShape; symbols: string[] }>()
  for (const t of a.transitions) {
    const shape = shapeOf(t)
    const key = `${pairKey(t.from, t.to)}\u0000${shapeKey(shape)}`
    const entry = merged.get(key) ?? { from: t.from, to: t.to, shape, symbols: [] }
    entry.symbols.push(t.symbol)
    merged.set(key, entry)
  }

  const edges: Edge<TransitionEdgeData>[] = [...merged.entries()].map(([key, { from, to, shape, symbols }]) => ({
    id: key,
    type: 'transition',
    source: from,
    target: to,
    label: symbols.join(', '),
    data: { shape },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#334155' },
  }))

  return { nodes, edges }
}
