import { describe, expect, it } from 'vitest'
import { lectureNfa } from './examples'
import { subsetConstruction } from './subsetConstruction'

describe('subsetConstruction', () => {
  it('converts the lecture ε-NFA into the correct DFA', () => {
    const rows = subsetConstruction(lectureNfa)
    expect(rows).toHaveLength(7)
    expect(rows).toEqual(expect.arrayContaining([
      { set: '{1,3}', next: { a: '{2,5}', b: '{4,6}' }, start: true, accept: false },
      { set: '{2,5}', next: { a: '{}', b: '{}' }, start: false, accept: true },
      { set: '{4,6}', next: { a: '{6}', b: '{3}' }, start: false, accept: true },
      { set: '{6}', next: { a: '{6}', b: '{}' }, start: false, accept: true },
      { set: '{3}', next: { a: '{5}', b: '{4,6}' }, start: false, accept: false },
      { set: '{5}', next: { a: '{}', b: '{}' }, start: false, accept: true },
      { set: '{}', next: { a: '{}', b: '{}' }, start: false, accept: false },
    ]))
  })

  it('only one row is the start row', () => {
    const rows = subsetConstruction(lectureNfa)
    const startRows = rows.filter(r => r.start)
    expect(startRows).toHaveLength(1)
    expect(startRows[0].set).toBe('{1,3}')
  })

  it('converts NFA with no ε-moves', () => {
    const rows =subsetConstruction({
        states: [
            { id: 'p', x: 0, y: 0, start: true },
            { id: 'q', x: 1, y: 1, accept: true },
        ],
        transitions: [
            { from: 'p', symbol: 'a', to: 'q'},
            { from: 'p', symbol: 'a', to: 'p'},
        ],
    })
    expect(rows).toHaveLength(2)
    expect(rows).toEqual(expect.arrayContaining([
        { set: '{p}', next: { a: '{p,q}' }, start: true, accept: false },
        { set: '{p,q}', next: { a: '{p,q}' }, start: false, accept: true },
    ]))
  })
})