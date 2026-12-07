import { describe, expect, it } from 'vitest'
import { edgeGeometry } from './edgePath'

const A = { x: 0, y: 0 }
const B = { x: 200, y: 0 }
const R = 28

describe('edgeGeometry', () => {
  it('draws a straight arrow from circle edge to circle edge', () => {
    const g = edgeGeometry(A, B, R)
    expect(g.path).toBe('M 28,0 L 172,0')
    expect([g.labelX, g.labelY]).toEqual([100, 0])
  })

  it('bends "curve left" to the left of travel (up on screen when going right)', () => {
    const g = edgeGeometry(A, B, R, { kind: 'curve', side: 'left' })
    expect(g.path).toContain(' Q ')
    expect(g.labelY).toBeLessThan(0)
  })

  it('bends "curve right" the other way', () => {
    const g = edgeGeometry(A, B, R, { kind: 'curve', side: 'right' })
    expect(g.labelY).toBeGreaterThan(0)
  })

  it('makes two "curve left" arrows between the same states bulge on opposite sides', () => {
    const there = edgeGeometry(A, B, R, { kind: 'curve', side: 'left' })
    const back = edgeGeometry(B, A, R, { kind: 'curve', side: 'left' })
    expect(Math.sign(there.labelY)).toBe(-Math.sign(back.labelY))
  })

  it('puts "loop right" on the right of the state', () => {
    const g = edgeGeometry(A, A, R, { kind: 'loop', side: 'right' })
    expect(g.path).toContain(' C ')
    expect(g.labelX).toBeGreaterThan(R)
    expect(Math.abs(g.labelY)).toBeLessThan(1)
  })

  it('puts "loop up" above the state', () => {
    const g = edgeGeometry(A, A, R, { kind: 'loop', side: 'up' })
    expect(g.labelY).toBeLessThan(-R)
  })

  it('draws a self-loop with no shape as a loop above', () => {
    const g = edgeGeometry(A, A, R)
    expect(g.labelY).toBeLessThan(-R)
  })
})
