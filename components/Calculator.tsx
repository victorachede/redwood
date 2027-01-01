'use client'

import { Ink } from '@/components/Ink'
import { useState } from 'react'
import { calculate } from '@/app/lib/calc'

const KEYS = ['C', '√', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '⌫', '=']

/** A standard calculator, closed until the student asks for it. */
export function Calculator() {
  const [open, setOpen] = useState(false)
  const [sum, setSum] = useState('')
  const result = calculate(sum)

  function press(k: string) {
    if (k === 'C') setSum('')
    else if (k === '⌫') setSum((s) => s.slice(0, -1))
    else if (k === '=') setSum((s) => (calculate(s) === null ? s : String(calculate(s)).replace('-', '−')))
    else setSum((s) => (s + k).slice(0, 40))
  }

  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} className="calc-open press" aria-expanded={open} aria-label="Calculator">
        <Ink name="calc" />
      </button>
      {open && (
        <div className="calc" role="dialog" aria-label="Calculator">
          <div className="calc-head">
            <span>Calculator</span>
            <button type="button" onClick={() => setOpen(false)} className="press">Close</button>
          </div>
          <div className="calc-screen">
            <p>{sum || '0'}</p>
            <b>{sum && result !== null ? `= ${result}` : ' '}</b>
          </div>
          <div className="calc-keys">
            {KEYS.map((k) => (
              <button key={k} type="button" onClick={() => press(k)} className={`press ${k === '=' ? 'calc-eq' : /[÷×−+]/.test(k) ? 'calc-op' : ''}`}>
                {k}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
