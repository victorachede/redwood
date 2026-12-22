'use client'

import type { RefObject } from 'react'

const KEYS = [
  'x', 'y', '²', '√', 'π', 'θ',
  '7', '8', '9', '(', ')', '÷',
  '4', '5', '6', '×', '=', '/',
  '1', '2', '3', '−', '+', '^',
  'abc', '0', '.', '␣', '⌫',
]

const LABELS: Record<string, string> = { abc: 'ABC', '␣': 'Space', '⌫': 'Delete' }

/** Subjects where typing symbols on a phone keyboard is a chore. */
export const usesMathKeys = (subject: string) => ['mathematics', 'physics', 'chemistry'].includes(subject)

/**
 * A keypad that stands in for the phone's keyboard. The field keeps focus
 * (with inputMode="none" set by the caller), so the caret stays where it is.
 */
export function MathKeys({
  field,
  value,
  onChange,
  onAbc,
}: {
  field: RefObject<HTMLInputElement | HTMLTextAreaElement | null>
  value: string
  onChange: (v: string) => void
  onAbc: () => void
}) {
  function press(k: string) {
    if (k === 'abc') return onAbc()
    const el = field.current
    const from = el?.selectionStart ?? value.length
    const to = el?.selectionEnd ?? from
    const text = k === '⌫' ? '' : k === '␣' ? ' ' : k
    const start = k === '⌫' && from === to ? Math.max(0, from - 1) : from
    onChange(value.slice(0, start) + text + value.slice(to))
    const caret = start + text.length
    requestAnimationFrame(() => el?.setSelectionRange(caret, caret))
  }

  return (
    // Stopping the pointer here keeps the field focused while keys are tapped.
    <div className="mk" onPointerDown={(e) => e.preventDefault()}>
      {KEYS.map((k) => (
        <button key={k} type="button" onClick={() => press(k)} className={`press ${k === '␣' ? 'mk-wide' : ''}`} aria-label={LABELS[k] ?? k}>
          {k === '␣' ? 'space' : (LABELS[k] === 'Delete' ? '⌫' : (LABELS[k] ?? k))}
        </button>
      ))}
    </div>
  )
}
