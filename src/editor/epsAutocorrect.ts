import { EditorView } from 'codemirror'

const WORD_CHAR = /[A-Za-z0-9_]/

/**
 * Should "eps" at the end of `before` become "ε", now that `typed` was typed after it?
 * Only when "eps" is a whole word: nothing word-like before it (so not "steps"),
 * and the next character is not a letter or digit (so not "epsilon").
 */
export function completesEps(before: string, typed: string): boolean {
  if (typed.length !== 1 || WORD_CHAR.test(typed)) return false
  if (!before.endsWith('eps')) return false
  const charBeforeEps = before.slice(-4, -3) // '' at the very start of the document
  return !WORD_CHAR.test(charBeforeEps)
}

/** CodeMirror extension: turns "eps" into "ε" when the next character is typed, e.g. "-eps-" → "-ε-". */
export const epsAutocorrect = EditorView.inputHandler.of((view, from, to, text) => {
  const before = view.state.sliceDoc(Math.max(0, from - 4), from)
  if (!completesEps(before, text)) return false
  view.dispatch({
    changes: { from: from - 3, to, insert: 'ε' + text },
    selection: { anchor: from - 3 + 1 + text.length },
  })
  return true
})