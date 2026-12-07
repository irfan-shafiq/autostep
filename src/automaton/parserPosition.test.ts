import { describe, expect, it } from 'vitest'
import { lectureNfa, lectureNfaSource } from './examples'
import { parse } from './parser'

describe('state positions', () => {
  it('reads a position without "at"', () => {
    const { automaton, errors } = parse('state 1 2.5,-1 start')
    expect(errors).toEqual([])
    expect(automaton.states[0]).toEqual({ id: '1', x: 2.5, y: -1, start: true })
  })

  it('still reads a position with "at"', () => {
    expect(parse('state 1 at 0,0').automaton.states[0]).toEqual({ id: '1', x: 0, y: 0 })
  })

  it('allows spaces round the comma', () => {
    expect(parse('state 1 3, 4').automaton.states[0]).toEqual({ id: '1', x: 3, y: 4 })
  })

  it('does not mistake a set name like {1,3} for a position', () => {
    expect(parse('state {1,3} start').automaton.states[0]).toEqual({ id: '{1,3}', start: true })
  })

  it('reads the whole example', () => {
    const { automaton, errors } = parse(lectureNfaSource)
    expect(errors).toEqual([])
    expect(automaton).toEqual(lectureNfa)
  })
})
