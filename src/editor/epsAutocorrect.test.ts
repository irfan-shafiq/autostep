import { describe, expect, it } from 'vitest'
import { completesEps } from './epsAutocorrect'

describe('completesEps', () => {
  it('replaces eps inside an arrow when the next "-" is typed: "1 -eps" + "-"', () => {
    expect(completesEps('1 -eps', '-')).toBe(true)
  })

  it('replaces eps followed by a space, or at the very start', () => {
    expect(completesEps(' eps', ' ')).toBe(true)
    expect(completesEps('eps', ' ')).toBe(true)
  })

  it('does not touch words that end in eps, like "steps"', () => {
    expect(completesEps('teps', ' ')).toBe(false)
  })

  it('does not touch words that start with eps, like "epsilon"', () => {
    expect(completesEps(' eps', 'i')).toBe(false)
  })

  it('does nothing until "eps" is complete', () => {
    expect(completesEps(' ep', 's')).toBe(false)
  })
})