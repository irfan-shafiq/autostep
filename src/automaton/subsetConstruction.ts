import { epsilonClosure, formatSet } from './epsilonClosure'
import { acceptStates, alphabet, startState, type Automaton } from './model'

export interface SubsetRow {
  set: string                       // e.g. '{1,3}'
  next: Record<string, string>      // symbol → next set, e.g. { a: '{2,5}' }
  start: boolean
  accept: boolean
}

/** Every NFA state reachable from `states` by ONE arrow labelled `symbol` (no ε-closure yet). */
export function move(a: Automaton, states: Set<string>, symbol: string): Set<string> {
  const result = new Set<string>()
  for (const t of a.transitions) {
    if (states.has(t.from) && t.symbol == symbol) result.add(t.to)
  }
  return result
}

export function subsetConstruction(nfa: Automaton): SubsetRow[] {
  const symbols = alphabet(nfa)          // e.g. ['a', 'b']
  const accepting = acceptStates(nfa)    // e.g. Set {'5', '6'}
  const start = startState(nfa)
  if (start === undefined) return []

  const startSet = epsilonClosure(nfa, [start])        // {1,3}
  const rows: SubsetRow[] = []
  const seen = new Set<string>([formatSet(startSet)])  // names of sets already found
  const toProcess: Set<string>[] = [startSet]          // sets still waiting for their row

  while (toProcess.length > 0) {
    const current = toProcess.shift()!                 // take the next waiting set
    const next: Record<string, string> = {}

    for (const x of symbols) {
      const target = epsilonClosure(nfa, move(nfa, current, x))
      const name = formatSet(target)
      next[x] = name
      if (!seen.has(name)) {                           // a NEW set → process it later
        seen.add(name)
        toProcess.push(target)
      }
    }

    rows.push({
      set: formatSet(current),
      next,
      start: rows.length === 0,
      accept: [...current].some(s => accepting.has(s)),
    })
  }

  return rows
}