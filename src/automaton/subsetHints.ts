import { epsilonClosure, formatSet } from './epsilonClosure'
import { EPSILON, acceptStates, startState, type Automaton } from './model'
import { parse } from './parser'
import { normaliseSet } from './stepChecker'
import { move, subsetConstruction } from './subsetConstruction'

/**
 * Diagnosis + 3-level hints for ONE wrong line of a subset construction answer.
 * A first version of the bug library for subset construction.
 */

export type SubsetMisconception =
  | 'forgot-closure-after-move' // wrote move(S, x) instead of ε-closure(move(S, x))
  | 'forgot-closure-at-start' // start state written as {start} instead of ε-closure(start)
  | 'from-set-not-closed' // used {4} as a DFA state when the real state is its ε-closure {4,6}
  | 'unreachable-set' // used a set that the DFA never reaches from its start state
  | 'accepting-rule' // a DFA state is accepting iff it contains an accepting NFA state
  | 'missing-states'
  | 'extra-states'
  | 'other'

export interface LineHints {
  misconception: SubsetMisconception
  hints: string[] // [nudge, what went wrong, answer]
}

const setOf = (text: string): Set<string> => {
  const inside = normaliseSet(text).slice(1, -1)
  return new Set(inside === '' ? [] : inside.split(','))
}

export function hintsForLine(nfa: Automaton, lineText: string): LineHints {
  const parsed = parse(lineText.trim())
  const t = parsed.automaton.transitions[0]
  const start = startState(nfa)

  // ----- state lines -----
  if (!t) {
    const s = parsed.automaton.states[0]
    if (!s) return other('Check this line against the syntax: "state {1,3} start" or "{1,3} -a-> {2,5}".')
    const set = normaliseSet(s.id)
    const correctStart = start ? formatSet(epsilonClosure(nfa, [start])) : '{}'

    if (s.start && start && set === formatSet([start]) && set !== correctStart) {
      const extra = [...epsilonClosure(nfa, [start])].find((q) => q !== start)
      return {
        misconception: 'forgot-closure-at-start',
        hints: [
          `The NFA starts in ${start}. Can it be anywhere else before reading any input?`,
          `The DFA's start state is the ε-closure of ${start}, not just {${start}}${extra ? `: ${start} has an ε-move to ${extra}` : ''}.`,
          `state ${correctStart} start`,
        ],
      }
    }

    const accepting = acceptStates(nfa)
    const inSet = [...setOf(set)].filter((q) => accepting.has(q))
    const shouldAccept = inSet.length > 0
    if (!!s.accept !== shouldAccept) {
      return {
        misconception: 'accepting-rule',
        hints: [
          `Which NFA states are inside ${set}? Are any of them accepting?`,
          shouldAccept
            ? `A DFA state is accepting if it contains ANY accepting NFA state. ${set} contains ${inSet.join(', ')}, which is accepting.`
            : `${set} contains no accepting NFA state, so it must not be accepting.`,
          `state ${set}${set === correctStart ? ' start' : ''}${shouldAccept ? ' accept' : ''}`,
        ],
      }
    }
    if (s.start && set !== correctStart) {
      return other(`Only one set is the start state: the ε-closure of the NFA's start state.`, `state ${correctStart} start`)
    }
    return other(`Check whether ${set} is one of the sets you can reach from the start.`)
  }

  // ----- transition lines -----
  const from = normaliseSet(t.from)
  const rows = subsetConstruction(nfa)

  // The left-hand set must be a state of the DFA. If it isn't, fix that before anything else.
  if (!rows.some((r) => r.set === from)) {
    const closed = formatSet(epsilonClosure(nfa, setOf(from)))
    const row = rows.find((r) => r.set === closed)
    if (row && closed !== from) {
      const added = [...setOf(closed)].filter((q) => !setOf(from).has(q))
      return {
        misconception: 'from-set-not-closed',
        hints: [
          `Is ${from} really one of your DFA's states? Think about how each DFA state is built.`,
          `Every DFA state is an ε-closure, so ${from} can't be one: from ${from} you can also reach ${added.join(', ')} by ε-moves. The state you mean is ${closed}.`,
          `${closed} -${t.symbol}-> ${row.next[t.symbol] ?? '{}'}`,
        ],
      }
    }
    const startSet = rows[0]?.set ?? '{}'
    return {
      misconception: 'unreachable-set',
      hints: [
        `Which sets has your DFA actually reached so far? Start from ${startSet} and follow your own transitions.`,
        `${from} is never reached from the start state ${startSet}, so it isn't a state of this DFA. Only add transitions for sets that appear on the right of an arrow (or the start set).`,
        `Delete this line, then add the transitions for the sets you have reached.`,
      ],
    }
  }

  const written = normaliseSet(t.to)
  const fromSet = setOf(from)
  const moved = move(nfa, fromSet, t.symbol)
  const correct = epsilonClosure(nfa, moved)
  const correctText = formatSet(correct)
  const movedText = formatSet(moved)
  const answer = `${from} -${t.symbol}-> ${correctText}`
  const writtenSet = setOf(written)
  const missing = [...correct].filter((q) => !writtenSet.has(q))
  const extra = [...writtenSet].filter((q) => !correct.has(q))

  // Bug: forgot the ε-closure after the move
  if (written === movedText && movedText !== correctText) {
    const link = nfa.transitions.find((e) => e.symbol === EPSILON && moved.has(e.from) && missing.includes(e.to))
    return {
      misconception: 'forgot-closure-after-move',
      hints: [
        `After reading ${t.symbol} from ${from} you reach ${movedText}. Can you get anywhere else from there without reading a symbol?`,
        link
          ? `You forgot the ε-closure after the move: ${link.from} has an ε-move to ${link.to}, so ${link.to} belongs in the set too.`
          : `You forgot the ε-closure after the move: follow the ε-moves from ${movedText}.`,
        answer,
      ],
    }
  }

  if (missing.length > 0 && extra.length === 0) {
    return {
      misconception: 'missing-states',
      hints: [
        `Some states are missing. List every state reachable from ${from} by one ${t.symbol}-arrow, then follow ε-moves.`,
        `Missing: ${formatSet(missing)}.`,
        answer,
      ],
    }
  }

  if (extra.length > 0 && missing.length === 0) {
    return {
      misconception: 'extra-states',
      hints: [
        `Check ${formatSet(extra)} again: can you reach it from ${from} by reading exactly one ${t.symbol}, plus ε-moves?`,
        `${formatSet(extra)} can't be reached from ${from} on ${t.symbol}.`,
        answer,
      ],
    }
  }

  return other(`Work it out in two steps: first move on ${t.symbol}, then take the ε-closure.`, answer)
}

function other(nudge: string, answer = 'Check this line again.'): LineHints {
  return { misconception: 'other', hints: [nudge, nudge, answer] }
}
