import type { ArrowShape } from '../automaton/model'

export interface Point {
  x: number
  y: number
}

export interface EdgeGeometry {
  /** SVG path ("M ... Q ..." or "M ... C ..."). */
  path: string
  /** Where the label sits. */
  labelX: number
  labelY: number
}

/** Screen directions (y grows downwards on screen, so "up" is negative y). */
const DIRECTIONS: Record<'up' | 'down' | 'left' | 'right', Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

const round = (n: number) => Math.round(n * 10) / 10
const add = (p: Point, q: Point): Point => ({ x: p.x + q.x, y: p.y + q.y })
const scale = (p: Point, k: number): Point => ({ x: p.x * k, y: p.y * k })
const unit = (from: Point, to: Point): Point => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const len = Math.hypot(dx, dy) || 1
  return { x: dx / len, y: dy / len }
}
const rotate = (p: Point, degrees: number): Point => {
  const r = (degrees * Math.PI) / 180
  return { x: p.x * Math.cos(r) - p.y * Math.sin(r), y: p.x * Math.sin(r) + p.y * Math.cos(r) }
}
const pt = (p: Point) => `${round(p.x)},${round(p.y)}`

/**
 * The arrow between two state circles (centres `a` and `b`, radius `r`).
 * - straight: a line from circle edge to circle edge
 * - curve left/right: bends to the left/right of the direction of travel
 * - loop up/down/left/right: a self-loop on that side of the state
 */
export function edgeGeometry(a: Point, b: Point, r: number, shape?: ArrowShape): EdgeGeometry {
  const selfLoop = a.x === b.x && a.y === b.y
  if (shape?.kind === 'loop' || selfLoop) {
    const side = shape?.kind === 'loop' ? shape.side : 'up'
    return loop(a, r, DIRECTIONS[side])
  }
  if (shape?.kind === 'curve') return curve(a, b, r, shape.side)
  return straight(a, b, r)
}

function straight(a: Point, b: Point, r: number): EdgeGeometry {
  const u = unit(a, b)
  const start = add(a, scale(u, r))
  const end = add(b, scale(u, -r))
  return {
    path: `M ${pt(start)} L ${pt(end)}`,
    labelX: round((start.x + end.x) / 2),
    labelY: round((start.y + end.y) / 2),
  }
}

function curve(a: Point, b: Point, r: number, side: 'left' | 'right'): EdgeGeometry {
  const u = unit(a, b)
  // On screen (y down), "left of travel" is the direction rotated -90°.
  const normal = side === 'left' ? { x: u.y, y: -u.x } : { x: -u.y, y: u.x }
  const dist = Math.hypot(b.x - a.x, b.y - a.y)
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  const control = add(mid, scale(normal, Math.max(30, dist * 0.25)))
  // Leave each circle in the direction of the control point, so the arrow meets the edge cleanly.
  const start = add(a, scale(unit(a, control), r))
  const end = add(b, scale(unit(b, control), r))
  // Point on the curve at t = 0.5.
  const label = add(add(scale(start, 0.25), scale(control, 0.5)), scale(end, 0.25))
  return {
    path: `M ${pt(start)} Q ${pt(control)} ${pt(end)}`,
    labelX: round(label.x),
    labelY: round(label.y),
  }
}

function loop(c: Point, r: number, d: Point): EdgeGeometry {
  const start = add(c, scale(rotate(d, -30), r))
  const end = add(c, scale(rotate(d, 30), r))
  const c1 = add(c, scale(rotate(d, -35), r * 3))
  const c2 = add(c, scale(rotate(d, 35), r * 3))
  // Point on the cubic curve at t = 0.5, pushed a little further out so the label clears the line.
  const top = add(add(scale(start, 0.125), scale(c1, 0.375)), add(scale(c2, 0.375), scale(end, 0.125)))
  const label = add(top, scale(d, 12))
  return {
    path: `M ${pt(start)} C ${pt(c1)} ${pt(c2)} ${pt(end)}`,
    labelX: round(label.x),
    labelY: round(label.y),
  }
}
