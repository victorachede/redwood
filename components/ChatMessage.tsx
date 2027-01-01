import type { ReactNode } from 'react'
import { Reply } from '@/components/icons'
import { EwinAvatar } from '@/components/EwinAvatar'
import { Portrait } from '@/components/cast/Portrait'
import type { Character } from '@/app/lib/cast'
import '@/components/lesson.css'

/**
 * One turn in a tutor conversation: the teacher's words on the left with
 * their face, the student's on the right. A run from one speaker shows the
 * face and name once.
 */
function formatTime(at: number) {
  return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(at)
}

export type ReplySnapshot = { label: string; snippet: string }

/** A day boundary between messages — "January 10, 2026" on a rule, the way
 *  a long-running thread breaks itself up instead of reading as one wall. */
export function DateDivider({ at }: { at: number }) {
  const label = new Intl.DateTimeFormat('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(at)
  return (
    <div className="my-4 flex items-center gap-3 px-2" role="separator" aria-label={label}>
      <div className="flex-1 border-t-2 border-dashed border-[var(--faded)]" />
      <span className="text-[11.5px] font-medium text-ink-faint">{label}</span>
      <div className="flex-1 border-t-2 border-dashed border-[var(--faded)]" />
    </div>
  )
}

export function ChatMessage({
  isStudent,
  grouped,
  at,
  replyTo,
  onReply,
  tutor,
  children,
}: {
  isStudent: boolean
  /** The cast teacher taking this lesson. Without one the tutor shows as EWIN. */
  tutor?: Character
  /** True when the previous row was the same speaker — hides the
   *  avatar/name so a run of messages reads as one turn. */
  grouped: boolean
  /** When this message was sent. Messages saved before this field existed
   *  have none — the row just omits the time rather than fake one. */
  at?: number
  /** A snapshot of the message this one replied to, if any. */
  replyTo?: ReplySnapshot
  /** Omit to make the row unreplyable — used for the "thinking" placeholder. */
  onReply?: () => void
  children: ReactNode
}) {
  const name = tutor?.name ?? 'EWIN'
  const reply = onReply && (
    <button type="button" onClick={onReply} aria-label="Reply" className="ln-reply press">
      <Reply className="h-3.5 w-3.5" />
    </button>
  )
  return (
    <div className={`ln-row ${grouped && !replyTo ? 'ln-row-same' : ''} ${isStudent ? 'ln-row-mine' : ''}`}>
      {isStudent ? (
        reply
      ) : (
        <div className="ln-gutter">
          {!grouped && (tutor ? <Portrait character={tutor} className="ln-face" /> : <EwinAvatar size={36} />)}
        </div>
      )}
      <div className="ln-col">
        {!grouped && (
          <p className="ln-who">
            {isStudent ? 'You' : name}
            {at ? ` · ${formatTime(at)}` : ''}
          </p>
        )}
        <div className="ln-bubble">
          {replyTo && (
            <p className="ln-quoted">
              <b>{replyTo.label}</b> {replyTo.snippet}
            </p>
          )}
          {children}
        </div>
      </div>
      {!isStudent && reply}
    </div>
  )
}
