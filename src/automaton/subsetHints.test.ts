import { describe, expect, it } from 'vitest'
import { lectureNfa } from './examples'
import { hintsForLine } from './subsetHints'

describe('hintsForLine (subset construction)', () => {
  it('diagnoses forgetting the ε-closure after a move: {1,3} -b-> {4}', () => {
    const h = hintsForLine(lectureNfa, '{1,3} -b-> {4}')
    expect(h.misconception).toBe('forgot-closure-after-move')
    expect(h.hints[1]).toContain('4 has an ε-move to 6')
    expect(h.hints[2]).toBe('{1,3} -b-> {4,6}')
  })

  it('diagnoses forgetting the ε-closure at the start: state {1} start', () => {
    const h = hintsForLine(lectureNfa, 'state {1} start')
    expect(h.misconception).toBe('forgot-closure-at-start')
    expect(h.hints[2]).toBe('state {1,3} start')
  })

  it('diagnoses the accepting rule: {2,5} contains 5, so it must accept', () => {
    const h = hintsForLine(lectureNfa, 'state {2,5}')
    expect(h.misconception).toBe('accepting-rule')
    expect(h.hints[1]).toContain('5')
  })

  it('diagnoses missing and extra states', () => {
    expect(hintsForLine(lectureNfa, '{3} -b-> {6}').misconception).toBe('missing-states')
    expect(hintsForLine(lectureNfa, '{1,3} -a-> {2,5,6}').misconception).toBe('extra-states')
  })

  it('always gives three hints', () => {
    expect(hintsForLine(lectureNfa, '{1,3} -a-> {6}').hints).toHaveLength(3)
  })
})
