'use client'

import { use, useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Caveat, STIX_Two_Text } from 'next/font/google'
import {
  AlertTriangle,
  ArrowUp,
  Calendar,
  Check,
  ClipboardList,
  Hand,
  Mic,
  Radio,
  StickyNote,
  X,
} from '@/components/icons'
import { getSubject } from '@/app/lib/subjects'
import { Calculator } from '@/components/Calculator'
import { MathKeys, usesMathKeys } from '@/components/MathKeys'
import { getSession } from '@/app/lib/auth'
import { unlockSpeech } from '@/app/lib/speak'
import { NextClassPicker } from '@/components/call/NextClassPicker'
import { buildLearnerProfile } from '@/app/lib/learnerProfile'
import { recordMastery, type MasteryLevel } from '@/app/lib/progress'
import { recordAssignment } from '@/app/lib/assignments'
import { addCard } from '@/app/lib/cards'
import {
  CALL_PHASES,
  EMPTY_BOARD,
  EMPTY_SUMMARY,
  PHASE_LABEL,
  applyBoardOp,
  parseBoardTool,
  phaseIndex,
  type BoardState,
  type CallSummary,
} from '@/app/lib/callBoard'
import {
  connectLiveSession,
  createDemoSession,
  type CallEvent,
  type CallSession,
  type CallTurn,
} from '@/app/lib/callSession'
import { Whiteboard } from '@/components/call/Whiteboard'
import { CallArtDefs, EndScene, StartScene } from '@/components/call/CallArt'
import { Portrait } from '@/components/cast/Portrait'
import { defaultTeacher, teacherFor, type Character } from '@/app/lib/cast'

type Recogniser = {
  lang: string
  onresult: (e: { results: { transcript: string }[][] }) => void
  onend: () => void
  start: () => void
}

/**
 * The voice call.
 *
 * Laid out like a lesson rather than a phone call: a whiteboard fills the
 * screen, the tutor sits in a small tile in its corner, captions run under it
 * word by word, and the controls are mute, raise a hand, and hang up. Before
 * the call a sheet shows the plan for today; after it, a sheet shows what was
 * saved.
 *
 * Everything on screen is driven by CallEvents (app/lib/callSession.ts), so
 * the live voice session and the development demo render the same way.
 */

const math = STIX_Two_Text({ subsets: ['latin'], weight: ['500'], style: ['normal', 'italic'], variable: '--font-math', display: 'swap' })
const pen = Caveat({ subsets: ['latin'], weight: ['700'], variable: '--font-pen', display: 'swap' })

/** The scripted lesson is for building and testing the screen, never for students. */
// Preview builds can switch the scripted lesson on; the live site never does.
const DEMO_ALLOWED = process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_DEMO_CALL === '1'

type Screen = 'checking' | 'not-voice-plan' | 'ready' | 'connecting' | 'not-configured' | 'live' | 'ended'
type Caption = { who: 'ewin' | 'you'; words: string[]; shown: number }

function formatElapsed(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** One line of plan for the start sheet, from what the app already knows. */
function planFor(subjectId: string, subjectName: string): string {
  const p = buildLearnerProfile(subjectId)
  const here = p?.subjects.find((s) => s.id === subjectId)
  if (here?.weak.length) return `Last time ${here.weak[0]} gave you trouble. We'll fix that first, then work an exam-style question together.`
  if (p?.recentMisses[0]?.topic) return `You recently missed a question on ${p.recentMisses[0].topic}. We'll start there, then try one like it.`
  if (p?.lastTopic && p.lastTopic.subject === subjectName) return `We'll pick up from ${p.lastTopic.topic}, check it stuck, then go one step further.`
  return `Tell EWIN what you're working on, or let it pick a WAEC topic to start with.`
}

export default function CallPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = use(params)
  const router = useRouter()
  const meta = getSubject(subject)
  const subjectLabel = meta?.name ?? subject

  const [screen, setScreen] = useState<Screen>('checking')
  const [demo, setDemo] = useState(false)
  const [plan, setPlan] = useState('')
  const [board, setBoard] = useState<BoardState>(EMPTY_BOARD)
  const [caption, setCaption] = useState<Caption | null>(null)
  const [turn, setTurn] = useState<CallTurn>('thinking')
  const [asking, setAsking] = useState<{ label?: string } | null>(null)
  const [mouth, setMouth] = useState(false)
  const [draft, setDraft] = useState('')
  const [hearing, setHearing] = useState(false)
  // Read after mount: the server cannot know whether this phone can listen.
  const [canListen, setCanListen] = useState(false)
  const [handUp, setHandUp] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [summary, setSummary] = useState<CallSummary>(EMPTY_SUMMARY)
  // The default teacher on the server and first render; the student's own
  // pick is read from storage once mounted.
  const [teacher, setTeacher] = useState<Character>(() => defaultTeacher(subject))

  // The maths keypad opens with the field; "ABC" swaps in the phone's own.
  const [pad, setPad] = useState(false)
  const [abc, setAbc] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const session = useRef<CallSession | null>(null)
  const tick = useRef<ReturnType<typeof setInterval> | null>(null)
  const reveal = useRef<ReturnType<typeof setInterval> | null>(null)
  const persist = useRef(true)

  useEffect(() => {
    const wantsDemo = DEMO_ALLOWED && new URLSearchParams(window.location.search).get('demo') === '1'
    // Reading the plan and the URL needs the browser, so it happens here
    // rather than during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDemo(wantsDemo)
    setCanListen('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
    setPlan(planFor(subject, subjectLabel))
    setTeacher(teacherFor(subject))
    setScreen(wantsDemo || getSession()?.plan === 'voice' ? 'ready' : 'not-voice-plan')
    return () => {
      session.current?.end()
      if (tick.current) clearInterval(tick.current)
      if (reveal.current) clearInterval(reveal.current)
    }
  }, [subject, subjectLabel])

  const showCaption = useCallback((who: Caption['who'], text: string, msPerWord: number) => {
    if (reveal.current) clearInterval(reveal.current)
    const words = text.split(' ')
    setCaption({ who, words, shown: 0 })
    reveal.current = setInterval(() => {
      setCaption((c) => {
        if (!c || c.shown >= c.words.length) {
          if (reveal.current) clearInterval(reveal.current)
          return c
        }
        return { ...c, shown: c.shown + 1 }
      })
    }, msPerWord)
  }, [])

  const finish = useCallback(() => {
    session.current?.end()
    session.current = null
    if (tick.current) clearInterval(tick.current)
    if (reveal.current) clearInterval(reveal.current)
    setAsking(null)
    setMouth(false)
    setHandUp(false)
    setScreen('ended')
  }, [])

  const onTool = useCallback(
    (name: string, input: unknown) => {
      const op = parseBoardTool(name, input)
      if (op) {
        setBoard((b) => applyBoardOp(b, op))
        if (op.op === 'mark' && op.input.mark === 'cross') setSummary((s) => ({ ...s, slips: s.slips + 1 }))
        return
      }
      const o = (input ?? {}) as Record<string, unknown>
      if (name === 'record_mastery' && typeof o.topic === 'string' && ['struggling', 'developing', 'solid'].includes(o.level as string)) {
        const level = o.level as MasteryLevel
        if (persist.current) recordMastery(subject, o.topic, level)
        setSummary((s) => ({ ...s, mastery: [...s.mastery.filter((m) => m.topic !== o.topic), { topic: o.topic as string, level }] }))
      } else if (name === 'assign_work' && (o.kind === 'homework' || o.kind === 'classwork')) {
        const brief = typeof o.brief === 'string' ? o.brief : undefined
        if (persist.current) recordAssignment({ kind: o.kind, subjectId: subject, topic: typeof o.topic === 'string' ? o.topic : undefined, brief })
        setSummary((s) => ({ ...s, homework: [...s.homework, brief ?? 'Practice from this call'] }))
      } else if (name === 'save_study_card' && typeof o.front === 'string' && typeof o.back === 'string') {
        if (persist.current) addCard({ front: o.front, back: o.back, subject, source: 'tutor' })
        setSummary((s) => ({ ...s, cards: [...s.cards, o.front as string] }))
      }
    },
    [subject],
  )

  const onEvent = useCallback(
    (e: CallEvent) => {
      switch (e.t) {
        case 'say':
          setAsking(null)
          if (reveal.current) clearInterval(reveal.current)
          setCaption({ who: 'ewin', words: e.text.split(' '), shown: 0 })
          break
        case 'word':
          setCaption((c) => (c ? { ...c, shown: e.n } : c))
          break
        case 'mouth':
          setMouth(e.on)
          break
        case 'heard':
          setAsking(null)
          showCaption('you', e.text, 120)
          break
        case 'nudge':
          if (reveal.current) clearInterval(reveal.current)
          setCaption({ who: 'ewin', words: e.text.split(' '), shown: e.text.split(' ').length })
          break
        case 'turn':
          setTurn(e.turn)
          if (e.turn !== 'speaking') setHandUp(false)
          break
        case 'ask':
          setAsking({ label: e.label })
          break
        case 'tool':
          onTool(e.name, e.input)
          break
        case 'ended':
          finish()
          break
      }
    },
    [finish, onTool, showCaption],
  )

  async function startCall() {
    setBoard(EMPTY_BOARD)
    setSummary(EMPTY_SUMMARY)
    setCaption(null)
    setElapsed(0)
    setScreen('connecting')

    unlockSpeech()
    const first = getSession()?.displayName?.split(' ')[0] || 'there'
    try {
      if (demo) {
        persist.current = false
        session.current = createDemoSession(onEvent, first)
      } else {
        persist.current = true
        session.current = await connectLiveSession(subject, teacher.id, onEvent)
      }
    } catch {
      setScreen('not-configured')
      return
    }
    setScreen('live')
    if (tick.current) clearInterval(tick.current)
    tick.current = setInterval(() => setElapsed((s) => s + 1), 1000)
    session.current.start()
  }

  function raiseHand() {
    if (turn !== 'speaking') return
    setHandUp(true)
    session.current?.interrupt()
  }

  function send(text: string) {
    if (!text.trim()) return
    setDraft('')
    session.current?.reply(text)
  }

  /** Listens once with the phone's own speech recognition, where it has one. */
  function talk() {
    const w = window as unknown as Record<string, new () => Recogniser>
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!Recognition) return
    const r = new Recognition()
    r.lang = 'en-NG'
    r.onresult = (e) => send(e.results[0][0].transcript)
    r.onend = () => setHearing(false)
    setHearing(true)
    r.start()
  }

  const fonts = `${math.variable} ${pen.variable}`

  if (screen === 'checking') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-paper px-6">
        <div className="w-full max-w-sm space-y-3">
          <div className="skeleton h-11 w-11 rounded-2xl" />
          <div className="skeleton h-5 w-2/3" />
          <div className="skeleton h-4 w-full" />
        </div>
      </main>
    )
  }

  if (screen === 'not-voice-plan' || screen === 'not-configured') {
    const upgrade = screen === 'not-voice-plan'
    return (
      <main className="flex min-h-dvh items-center justify-center bg-paper px-5 text-ink">
        <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-7 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft">
            <Radio className="h-6 w-6 text-primary" />
          </span>
          <h1 className="font-display text-[20px] text-ink">
            {upgrade ? 'Voice is a Voice-tier feature' : 'Voice is launching soon'}
          </h1>
          <p className="mx-auto mt-2.5 max-w-xs text-[14px] leading-relaxed text-ink-muted">
            {upgrade
              ? 'A teacher on a call, with a whiteboard. Upgrade to unlock it.'
              : 'The call screen is built. We’re still connecting the line. Check back soon.'}
          </p>
          <Link
            href={upgrade ? '/pricing' : '/dashboard'}
            className="press mt-6 inline-block rounded-full bg-primary px-6 py-3 text-[14.5px] font-medium text-on-primary no-underline"
          >
            {upgrade ? 'See pricing' : 'Back to Today'}
          </Link>
          {upgrade && (
            <p className="mt-3.5 text-[13px] text-ink-muted">
              <Link href="/dashboard" className="font-medium text-primary no-underline">
                Back to Today
              </Link>
            </p>
          )}
        </div>
      </main>
    )
  }

  const phase = phaseIndex(board.phase)
  const live = screen === 'live'
  const placeholder = asking
    ? hearing ? 'Listening…' : asking.label ? 'Go ahead…' : 'Your answer…'
    : turn === 'speaking' ? `${teacher.name} is explaining` : 'Thinking…'

  return (
    <main className={`vc ${fonts} ${live && turn === 'speaking' ? 'vc-speaking' : ''} ${live && turn === 'listening' ? 'vc-listening' : ''}`}>
      <CallArtDefs />

      <header className="vc-bar">
        <button type="button" onClick={live ? finish : () => router.push('/dashboard')} className="vc-icon-btn press" aria-label={live ? 'End call' : 'Close'}>
          <X className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-semibold leading-tight text-ink">{subjectLabel}</p>
          <p className="truncate text-[12px] leading-tight text-ink-muted">{board.title || `Live call with ${teacher.name}`}</p>
        </div>
        {subject !== 'english' && <Calculator />}
        {live && (
          <span className="vc-timer tnum" aria-label={`Call time ${formatElapsed(elapsed)}`}>
            <i aria-hidden />
            {formatElapsed(elapsed)}
          </span>
        )}
      </header>

      <div className="vc-plan" aria-label={`Lesson part ${phase + 1} of 5: ${PHASE_LABEL[board.phase]}`}>
        <div className="vc-segs" aria-hidden>
          {CALL_PHASES.map((p, i) => (
            <i key={p} className={i < phase ? 'vc-done' : i === phase && live ? 'vc-now' : ''} />
          ))}
        </div>
        <div className="vc-plan-label" aria-hidden>
          <b>{PHASE_LABEL[board.phase]}</b>
          <span>{phase + 1} of 5</span>
        </div>
      </div>

      <div className="vc-board-wrap">
        <Whiteboard board={board}>
          <div className="vc-tile" aria-hidden>
            <Portrait character={teacher} talking={live && mouth} className="vc-tile-portrait" />
            <span className="vc-tile-name">
              <span className="vc-bars"><i /><i /><i /></span>
              {teacher.name}
            </span>
          </div>
        </Whiteboard>
      </div>

      <div className="vc-cap" aria-live="polite">
        {caption && (
          <>
            <p className={`vc-cap-who ${caption.who === 'you' ? 'vc-cap-you' : ''}`}>{caption.who === 'you' ? 'You' : teacher.name}</p>
            <p className="vc-cap-text">
              {caption.words.map((w, i) => (
                <span key={i} className={i < caption.shown ? 'vc-said' : undefined}>
                  {w}{' '}
                </span>
              ))}
            </p>
          </>
        )}
      </div>

      {/* One bar, ASKTC's way: a pill and a single button that does the next thing. */}
      {live && (
        <form
          className="vc-ask pb-safe"
          // Tapping Send must not blur the field first: the keypad would close
          // and move the button out from under the finger.
          onPointerDown={(e) => {
            if (!(e.target instanceof HTMLInputElement)) e.preventDefault()
          }}
          onSubmit={(e) => {
            e.preventDefault()
            if (asking) send(draft)
          }}
        >
          <div className="vc-pill">
            <input
              ref={field}
              inputMode={usesMathKeys(subject) && !abc ? 'none' : 'text'}
              onFocus={() => setPad(true)}
              onBlur={() => setPad(false)}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              aria-label="Your answer"
              autoComplete="off"
              disabled={!asking}
            />
            {!asking ? (
              <button type="button" onClick={raiseHand} disabled={turn !== 'speaking'} className="vc-act vc-act-quiet press" aria-pressed={handUp} aria-label="Raise your hand to interrupt">
                <Hand className="h-5 w-5" />
              </button>
            ) : canListen && !draft.trim() ? (
              <button type="button" onClick={talk} className="vc-act press" aria-pressed={hearing} aria-label="Say your answer">
                <Mic className="h-5 w-5" />
              </button>
            ) : (
              <button type="submit" className="vc-act press" disabled={!draft.trim()} aria-label="Send your answer">
                <ArrowUp className="h-5 w-5" />
              </button>
            )}
          </div>
          {pad && asking && usesMathKeys(subject) && !abc && (
            <MathKeys
              field={field}
              value={draft}
              onChange={setDraft}
              onAbc={() => {
                // Refocus so the phone brings its keyboard up.
                setAbc(true)
                field.current?.blur()
                setTimeout(() => field.current?.focus(), 50)
              }}
            />
          )}
          {abc && asking && usesMathKeys(subject) && (
            <button type="button" className="mt-2 text-[12.5px] font-semibold text-primary" onPointerDown={(e) => e.preventDefault()} onClick={() => setAbc(false)}>
              Maths keys
            </button>
          )}
        </form>
      )}

      {(screen === 'ready' || screen === 'connecting') && (
        <div className="vc-sheet">
          <div className="vc-sheet-card">
            <StartScene teacher={teacher.look} />
            <h1 className="mt-4 text-[20px] font-semibold text-ink">Call {teacher.name} about {subjectLabel}</h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
              About ten minutes. Talk out loud and follow the whiteboard.{' '}
              <Link href={`/cast?subject=${subject}`} className="font-semibold text-primary no-underline">Change teacher</Link>
            </p>
            <div className="vc-prep">
              <b><Calendar className="h-3.5 w-3.5" />Today&rsquo;s plan</b>
              {plan}
            </div>
            <button type="button" onClick={startCall} disabled={screen === 'connecting'} className="vc-btn press">
              {screen === 'connecting' ? 'Connecting…' : 'Start call'}
            </button>
            {demo && <p className="mt-3 text-center text-[12px] text-ink-faint">Development demo. Nothing from this call is saved.</p>}
          </div>
        </div>
      )}

      {screen === 'ended' && (
        <div className="vc-sheet">
          <div className="vc-sheet-card">
            <EndScene />
            <h1 className="mt-4 text-[20px] font-semibold text-ink">Good session.</h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
              Call ended after {formatElapsed(Math.max(1, elapsed))}. {demo ? 'This was a demo, so nothing was saved.' : 'Here’s what EWIN saved for you.'}
            </p>
            <ul className="vc-sum">
              {summary.mastery.map((m) => (
                <li key={m.topic}><i className="bg-correct"><Check className="h-3.5 w-3.5" /></i><span><b>{m.topic}</b> is now {m.level}</span></li>
              ))}
              <li>
                <i className="vc-bg-learner"><AlertTriangle className="h-3.5 w-3.5" /></i>
                <span>
                  {summary.slips ? <><b>{summary.slips} {summary.slips === 1 ? 'slip' : 'slips'}</b>, each marked on the board. EWIN will check this topic again next time.</> : <><b>No slips.</b> EWIN will still come back to this in a few days.</>}
                </span>
              </li>
              {summary.homework.map((h, i) => (
                <li key={`h${i}`}><i className="bg-streak"><ClipboardList className="h-3.5 w-3.5" /></i><span><b>Homework:</b> {h}</span></li>
              ))}
              {summary.cards.map((c, i) => (
                <li key={`c${i}`}><i className="bg-primary"><StickyNote className="h-3.5 w-3.5" /></i><span><b>Study card saved:</b> {c}</span></li>
              ))}
            </ul>
            <NextClassPicker subjectId={subject} subjectName={subjectLabel} teacherName={teacher.name} />
            <Link href="/dashboard" className="vc-btn press no-underline">Back to Today</Link>
            <button type="button" onClick={() => setScreen('ready')} className="vc-btn vc-btn-quiet press">Call again</button>
          </div>
        </div>
      )}
    </main>
  )
}
