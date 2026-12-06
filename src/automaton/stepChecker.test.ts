import { describe, expect, it } from 'vitest'
import { lectureNfa } from './examples'
import { checkSubsetAnswer } from './stepChecker'

describe('checkSubsetAnswer', () => {
  it('marks a correct transition line as correct', () => {
    const result = checkSubsetAnswer(lectureNfa, '{1,3} -a-> {2,5}')
    expect(result).toEqual([{ line: 1, correct: true }])
  })

  it('marks a wrong line', () => {
    const result = checkSubsetAnswer(lectureNfa, '{1,3} -b-> {4}')
    expect(result).toMatchObject([{ line: 1, correct: false }])
    expect(result[0].message).toBeDefined()
  })

  it('marks correct transition with different order', () => {
    const result = checkSubsetAnswer(lectureNfa, '{3,1} -a-> {5,2}')
    expect(result).toEqual([{ line: 1, correct: true }])
  })

  it('skipped blank line and comment', () => {
    const result = checkSubsetAnswer(lectureNfa, '# my answer\n{1,3} -a-> {2,5}\n\n{1,3} -b-> {4,6}')
    expect(result).toEqual([{ line: 2, correct: true }, { line: 4, correct: true }])
  })

  it('marks a set that doesnt exist', () => {
    const result = checkSubsetAnswer(lectureNfa, '{1,4} -a-> {2}')
    expect(result).toMatchObject([{ line: 1, correct: false }])
    expect(result[0].message).toBeDefined()
  })
})