'use client'

/**
 * A study card: question on the front, answer on the back.
 *
 * Controlled, so the page can flip it from the keyboard as well as a tap.
 * The answer side is gold, so which side is showing is obvious at a glance.
 */
export function FlipCard({
  front,
  back,
  subject,
  note,
  flipped,
  onFlip,
}: {
  front: string
  back: string
  subject?: string
  /** A small line under the question, such as where the card came from. */
  note?: string
  flipped: boolean
  onFlip: (flipped: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onFlip(!flipped)}
      aria-pressed={flipped}
      aria-label={flipped ? `Answer: ${back}. Tap to see the question.` : `Question: ${front}. Tap to see the answer.`}
      className="cd-card"
    >
      {/* Cards waiting behind, so the deck reads as a deck */}
      <span aria-hidden className="cd-behind" style={{ background: '#8fc2ff', transform: 'rotate(-5deg)' }} />
      <span aria-hidden className="cd-behind" style={{ background: '#ff9e7d', transform: 'rotate(4deg)' }} />

      <span className="cd-turner" style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}>
        <span aria-hidden={flipped} className="cd-side">
          <small>{subject ?? 'Question'}</small>
          <span className="cd-text">{front}</span>
          <small>{note ?? 'Tap to turn'}</small>
        </span>
        <span aria-hidden={!flipped} className="cd-side cd-back">
          <small>Answer</small>
          <span className="cd-text">{back}</span>
          <small>How well did you know it?</small>
        </span>
      </span>
    </button>
  )
}
