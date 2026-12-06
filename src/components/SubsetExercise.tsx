import { useMemo, useState } from 'react'
import { alphabet, type Automaton } from '../automaton/model'
import { parse } from '../automaton/parser'
import { checkSubsetAnswer, type LineCheck } from '../automaton/stepChecker'
import { subsetConstruction } from '../automaton/subsetConstruction'
import { hintsForLine, type LineHints } from '../automaton/subsetHints'
import { CodeEditor } from './CodeEditor'
import { Diagram } from './Diagram'

const STARTER = `# Convert the NFA above into a DFA.
# One line per state or transition, for example:
#   state {1,2} start
#   {1,2} -a-> {3}

`

const HINT_TITLES = ['Hint 1 · Nudge', 'Hint 2 · What went wrong', 'Hint 3 · Answer']

const MISCONCEPTION_LABELS: Record<string, string> = {
  'forgot-closure-after-move': 'forgot the ε-closure after a move',
  'forgot-closure-at-start': 'forgot the ε-closure of the start state',
  'accepting-rule': 'which DFA states are accepting',
  'missing-states': 'missing states',
  'extra-states': 'extra states',
}

/**
 * Subset construction exercise on whatever NFA is in the main editor:
 * the student writes the DFA, each line is checked, and the first wrong line gets 3-level hints.
 */
export function SubsetExercise({ nfa }: { nfa: Automaton }) {
  const [answer, setAnswer] = useState(STARTER)
  const [checks, setChecks] = useState<LineCheck[] | null>(null)
  const [hintLevel, setHintLevel] = useState(1)

  const answerDfa = useMemo(() => parse(answer).automaton, [answer])
  const totalTransitions = useMemo(
    () => subsetConstruction(nfa).length * alphabet(nfa).length,
    [nfa],
  )

  const lines = answer.split('\n')
  const isTransition = (c: LineCheck) => (lines[c.line - 1] ?? '').includes('->')
  const correctTransitions = checks ? checks.filter((c) => c.correct && isTransition(c)).length : 0

  const firstWrong = checks?.find((c) => !c.correct)
  const hints: LineHints | null = firstWrong ? hintsForLine(nfa, lines[firstWrong.line - 1] ?? '') : null

  const check = () => {
    setChecks(checkSubsetAnswer(nfa, answer))
    setHintLevel(1)
  }

  return (
    <div className="subset-exercise">
      <div className="subset-answer">
        <CodeEditor
          initialValue={STARTER}
          onChange={(text) => {
            setAnswer(text)
            setChecks(null)
          }}
        />
        <div className="exercise-actions">
          <button type="button" onClick={check}>
            Check my answer
          </button>
          {checks && (
            <span className="muted">
              {correctTransitions} of {totalTransitions} transitions correct
            </span>
          )}
        </div>

        {checks && checks.length === 0 && <p className="muted">Write some lines first.</p>}

        {checks && checks.length > 0 && (
          <ul className="line-checks">
            {checks.map((c) => (
              <li key={c.line} className={c.correct ? 'line-ok' : 'line-bad'}>
                <span aria-hidden="true">{c.correct ? '✓' : '✗'}</span> Line {c.line}
                {c.correct ? '' : `: ${c.message ?? 'not correct'}`}
              </li>
            ))}
          </ul>
        )}

        {checks && checks.length > 0 && !firstWrong && correctTransitions === totalTransitions && (
          <p className="ok">All transitions correct. You've built the whole DFA!</p>
        )}

        {firstWrong && hints && (
          <div className="feedback" aria-live="polite">
            <p className="feedback-title">Line {firstWrong.line} needs fixing.</p>
            {hints.hints.slice(0, hintLevel).map((hint, i) => (
              <div key={i} className="hint">
                <p className="hint-title">{HINT_TITLES[i]}</p>
                <p>{hint}</p>
                {i === 1 && MISCONCEPTION_LABELS[hints.misconception] && (
                  <span className="tag">Misconception: {MISCONCEPTION_LABELS[hints.misconception]}</span>
                )}
              </div>
            ))}
            {hintLevel < 3 && (
              <button type="button" className="secondary" onClick={() => setHintLevel(hintLevel + 1)}>
                {hintLevel === 1 ? 'Show hint 2: what went wrong' : 'Show hint 3: the answer'}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="subset-diagram">
        <h3>Your DFA, drawn live</h3>
        <Diagram automaton={answerDfa} />
      </div>
    </div>
  )
}
