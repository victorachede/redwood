'use client'

/* The test that jumps the queue. No answers are shown along the way. */

import { useState } from 'react'
import { X } from '@/components/icons'
import { Diagram } from '@/components/Diagram'
import { ProgressLine } from '@/components/QuizArt'
import { Right, Wrong } from '@/components/QuizScene'
import { passMark } from '@/app/lib/topicGate'
import type { PastQuestion } from '@/app/lib/questions'
import '@/components/pick.css'

export function TopicTest({
  topic,
  questions,
  onPass,
  onClose,
}: {
  topic: string
  questions: PastQuestion[]
  onPass: () => void
  onClose: () => void
}) {
  const [index, setIndex] = useState(-1)
  const [score, setScore] = useState(0)
  const total = questions.length
  const need = passMark(total)
  const q = questions[index]

  function choose(key: string) {
    const next = score + (key === q.answer ? 1 : 0)
    setScore(next)
    setIndex(index + 1)
    if (index + 1 === total && next >= need) onPass()
  }

  const close = (
    <button type="button" onClick={onClose} aria-label="Close the test" className="pk-back press">
      <X className="h-5 w-5" />
    </button>
  )

  return (
    <main className="pk pq" role="dialog" aria-modal="true" aria-label={`Test to open ${topic}`}>
      <header className="pq-top">
        {close}
        {q && <ProgressLine value={index / total} label={`Question ${index + 1} of ${total}`} />}
      </header>

      <div className="pq-body">
        {q ? (
          <div key={q.id} className="pq-card rise">
            <h2>{q.question}</h2>
            {q.figure && (
              <div className="mt-3.5">
                <Diagram spec={q.figure} />
              </div>
            )}
            <div className="pq-options">
              {(['A', 'B', 'C', 'D'] as const).map((key) => (
                <button key={key} type="button" onClick={() => choose(key)} className="pq-option press">
                  <b>{key}</b>
                  <span>{q.options[key]}</span>
                </button>
              ))}
            </div>
          </div>
        ) : index < 0 ? (
          <div className="pq-card">
            <h1>
              Skip <em>ahead?</em>
            </h1>
            <p className="pk-sub mt-3">
              Get {need} of {total} right and {topic} opens.
            </p>
            <button type="button" onClick={() => setIndex(0)} className="pk-go press">
              Take the test
            </button>
            <button type="button" onClick={onClose} className="pk-go pk-alt press">
              Not now
            </button>
          </div>
        ) : (
          <div className="pq-card pq-react">
            {score >= need ? <Right /> : <Wrong />}
            <h1>
              {score} of <em>{total}.</em>
            </h1>
            <p className="pk-sub mt-3">
              {score >= need ? `${topic} is open.` : `You need ${need}. Learn the earlier topics, then try again.`}
            </p>
            <button type="button" onClick={onClose} className="pk-go press">
              {score >= need ? 'Keep going' : 'Back to the path'}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
