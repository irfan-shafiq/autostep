import { formatSet } from './epsilonClosure'
import type { Automaton } from './model'
import { parse } from './parser'
import { subsetConstruction } from './subsetConstruction'

export interface LineCheck {
  line: number          // 1 = first line
  correct: boolean
  message?: string      // why it's wrong (doesn't give the answer away)
  expected?: string     // the correct set, saved for hint 3 later
}

/** Writes a set in the standard way: '{3, 1}' → '{1,3}'. Anything else is left as it is. */
export function normaliseSet(text: string): string {
  const t = text.trim()
  if (!t.startsWith('{') || !t.endsWith('}')) return t
  const ids = t.slice(1, -1).split(',').map((s) => s.trim()).filter((s) => s !== '')
  return formatSet(ids)
}

export function checkSubsetAnswer(nfa: Automaton, answer: string): LineCheck[] {
  const rows = subsetConstruction(nfa)          // the correct DFA
  const results: LineCheck[] = []
  const seen = new Map<string, number>()        // "set symbol" → line it first appeared on

  answer.split('\n').forEach((rawLine, index) => {
    const line = index + 1
    const text = rawLine.trim()
    if (text === '' || text.startsWith('#')) return

    // Reuse the parser to read this one line
    const parsed = parse(text)
    if (parsed.errors.length > 0) {
      results.push({ line, correct: false, message: parsed.errors[0].message })
      return
    }

    // --- A state line, e.g. "state {1,3} start" ---
    const t = parsed.automaton.transitions[0]
    if (t === undefined) {
      const s = parsed.automaton.states[0]
      const set = normaliseSet(s.id)
      const row = rows.find((r) => r.set === from)
      if (!row) { results.push({ line, correct: false, message: `${set} isn't a state of this DFA` }); return }
      if (!!s.start !== row.start) { results.push({ line, correct: false, message: row.start ? `${set} should be the start state` : `${set} is not the start state` }); return }
      if (!!s.accept !== row.accept) { results.push({ line, correct: false, message: row.accept ? `${set} should be accepting` : `${set} should not be accepting` }); return }
      results.push({ line, correct: true })
      return
    }

    // --- A transition line, e.g. "{1,3} -b-> {4,6}" ---
    const from = normaliseSet(t.from)
    const to = normaliseSet(t.to)

    const row = rows.find((r) => r.from === from)
    if (!row) { results.push({ line, correct: false, message: `${from} isn't a state of this DFA` }); return }
    if (!(t.symbol in row.next)) { results.push({ line, correct: false, message: `"${t.symbol}" isn't in the alphabet` }); return }

    const key = `${from} ${t.symbol}`
    if (seen.has(key)) {
      results.push({ line, correct: false, message: `Conflicts with line ${seen.get(key)}: a DFA has one transition per symbol` })
      return
    }
    seen.set(key, line)

    if (to === row.next[t.symbol]) {                                                         // BLANK 3
      results.push({ line, correct: true })
    } else {
      results.push({ line, correct: false, message: `${from} on ${t.symbol} doesn't lead to ${to}`, expected: row.next[t.symbol] })
    }
  })

  return results
}