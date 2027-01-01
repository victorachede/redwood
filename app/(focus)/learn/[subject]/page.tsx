'use client'

import Link from 'next/link'
import { use, useEffect, useRef, useState } from 'react'
import { authHeaders } from '@/app/lib/authHeaders'
import { ArrowLeft, Camera, Lock, FileText, Plus, Reply, X, Phone } from '@/components/icons'
import { getSubject } from '@/app/lib/subjects'
import {
  saveSession,
  saveTutorMessages,
  recordMastery,
  loadTutorMessages,
  loadSessions,
  type TutorMessage,
  loadMastery,
} from '@/app/lib/progress'
import { addCard } from '@/app/lib/cards'
import { readTutorStream, type TutorEvent } from '@/app/lib/tutorProtocol'
import type {
  AssignWorkInput,
  SaveStudyCardInput,
  RecordMasteryInput,
} from '@/app/lib/tutorProtocol'
import { openWorkFromTutor } from '@/app/lib/workGate'
import { buildLearnerProfile } from '@/app/lib/learnerProfile'
import { prepareImage, type PreparedImage } from '@/app/lib/image'
import { Diagram } from '@/components/Diagram'
import type { ShowDiagramInput } from '@/app/lib/tutorProtocol'
import { Calculator } from '@/components/Calculator'
import { MathKeys, usesMathKeys } from '@/components/MathKeys'
import { ListenButton } from '@/components/ListenButton'
import { ChatMessage, DateDivider, type ReplySnapshot } from '@/components/ChatMessage'
import '@/components/lesson.css'
import { Signpost } from '@/components/TopicArt'
import { TopicTest } from '@/components/TopicTest'
import { openUpTo, passedIndex, savePass, testFor } from '@/app/lib/topicGate'
import { questionsForSubject } from '@/app/lib/questions'
import { Portrait } from '@/components/cast/Portrait'
import { defaultTeacher, teacherFor, type Character } from '@/app/lib/cast'

/** The transcript shape is owned by the data layer — see progress.ts. */
type Message = TutorMessage

/** Behind each subject's drawing, in SUBJECTS order. */

type DocAttach = { name: string; text: string }

function sameDay(a: number, b: number) {
  return new Date(a).toDateString() === new Date(b).toDateString()
}

function storageKey(subjectId: string, topic: string) {
  return `ewin-msgs-${subjectId}-${topic}`
}

function loadMessages(subjectId: string, topic: string): Message[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey(subjectId, topic)) || '[]') as Message[]
  } catch {
    return []
  }
}

function persistMessages(subjectId: string, topic: string, msgs: Message[]) {
  try {
    localStorage.setItem(storageKey(subjectId, topic), JSON.stringify(msgs.slice(-40)))
  } catch {
    /* ignore */
  }
  void saveTutorMessages({ subjectId, topic, messages: msgs.slice(-40) })
}

async function readTutorError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string }
    if (data?.error) return data.error
  } catch {
    /* ignore */
  }
  if (res.status === 503) return 'Tutor is not set up yet. Add ANTHROPIC_API_KEY in Vercel.'
  if (res.status >= 500) return 'Tutor could not reply right now. Try again in a moment.'
  return 'Something went wrong. Try again.'
}

function Thinking() {
  return (
    <div className="rise flex items-center gap-1.5 px-1 py-2">
      <span className="dot" />
      <span className="dot" />
      <span className="dot" />
      <span className="ml-1 text-[12.5px] text-ink-faint">EWIN is thinking</span>
    </div>
  )
}

/**
 * Splits a tutor reply into explanation and its check question.
 * The question is the point of the whole app, so it gets its own block in
 * butter yellow rather than being buried in a paragraph.
 */
function TutorBody({ text, streaming }: { text: string; streaming?: boolean }) {
  const i = text.search(/Question:/i)

  if (i === -1) {
    return (
      <p
        className={`whitespace-pre-wrap text-[15px] leading-[1.6] text-ink ${
          streaming ? 'caret' : ''
        }`}
      >
        {text.trim()}
      </p>
    )
  }

  const body = text.slice(0, i).trim()
  const question = text.slice(i).replace(/^Question:\s*/i, '').trim()

  return (
    <div className="space-y-3">
      {body && (
        <p className="whitespace-pre-wrap text-[15px] leading-[1.6] text-ink">{body}</p>
      )}
      <div className="ln-turn">
        <small>Your turn</small>
        <p className={streaming ? 'caret' : ''}>{question}</p>
      </div>
    </div>
  )
}

export default function LearnPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = use(params)
  const [focus, setFocus] = useState<string | null>(null)
  const [topicFromUrl, setTopicFromUrl] = useState<string | null>(null)
  const autoStarted = useRef(false)
  const meta = getSubject(subject)
  const subjectLabel =
    meta?.name ?? subject.charAt(0).toUpperCase() + subject.slice(1).replace(/-/g, ' ')
  /** Subject accent, used on the work the tutor assigns. */
  const accent = meta?.accent ?? 'var(--primary)'

  const [topic, setTopic] = useState<string | null>(null)
  // The subject's default teacher until the student's own pick is read from storage.
  const [teacher, setTeacher] = useState<Character>(() => defaultTeacher(subject))
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [demoMode, setDemoMode] = useState(false)
  const [suggestedCards, setSuggestedCards] = useState<{ front: string; back: string }[]>([])
  const [pendingWork, setPendingWork] = useState<AssignWorkInput | null>(null)
  const clarifyUsedRef = useRef(false)
  const [solid, setSolid] = useState<Set<string>>(() => new Set())
  const [passed, setPassed] = useState(0)
  /** The locked topic being tested for, by its place in the list. */
  const [testing, setTesting] = useState<number | null>(null)
  const [savedTopics, setSavedTopics] = useState<Record<string, boolean>>({})
  const [docs, setDocs] = useState<DocAttach[]>([])
  const [photos, setPhotos] = useState<PreparedImage[]>([])
  const [replyingTo, setReplyingTo] = useState<ReplySnapshot | null>(null)
  const photoRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [pad, setPad] = useState(false)
  const [abc, setAbc] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    // The choice of teacher lives in browser storage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTeacher(teacherFor(subject))
  }, [subject])

  useEffect(() => {
    const topics = meta?.topics ?? ['General foundations']
    const map: Record<string, boolean> = {}
    for (const tpc of topics) {
      map[tpc] = loadMessages(subject, tpc).length > 0
    }
    setSavedTopics(map)
    setSolid(new Set(loadMastery().filter((m) => m.subjectId === subject && m.level === 'solid').map((m) => m.topic)))
    setPassed(passedIndex(subject))

    // A conversation started on another device should show as resumable here.
    void loadSessions().forEach((sess) => {
      if (sess.subjectId === subject && sess.topic) map[sess.topic] = true
    })
    setSavedTopics({ ...map })
    try {
      const sp = new URLSearchParams(window.location.search)
      const q = sp.get('focus')
      const tp = sp.get('topic')
      if (q) setFocus(q)
      if (tp) setTopicFromUrl(tp)
    } catch {
      /* ignore */
    }
  }, [subject, meta?.topics])

  useEffect(() => {
    if (autoStarted.current || started) return
    if (!focus) return
    const chosen = topicFromUrl || meta?.topics?.[0] || 'General foundations'
    autoStarted.current = true
    void startSession(chosen, { focus })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, topicFromUrl, meta?.topics, started])

  async function onPickFiles(files: FileList | null) {
    if (!files?.length) return
    const next: DocAttach[] = [...docs]
    for (const file of Array.from(files).slice(0, 3 - docs.length)) {
      if (file.size > 400_000) {
        setError('File is too large (max ~400KB). Try a shorter note.')
        continue
      }
      const text = await file.text().catch(() => '')
      if (!text.trim()) {
        setError(`Could not read text from ${file.name}. Use .txt, .md, or other text notes.`)
        continue
      }
      next.push({ name: file.name, text: text.slice(0, 8000) })
    }
    setDocs(next.slice(0, 3))
    if (fileRef.current) fileRef.current.value = ''
  }

  /**
   * Runs one streamed turn: appends prose deltas to a live tutor message and
   * routes tool calls to real handlers. Replaces the old regex scraping of
   * ACTION:/BRIEF:/STUDY_CARDS: out of the model's prose.
   */
  async function runTurn(res: Response, base: Message[], type?: string) {
    let text = ''
    let failed: string | null = null
    const figures: ShowDiagramInput[] = []
    const at = Date.now()

    await readTutorStream(res, (e: TutorEvent) => {
      switch (e.t) {
        case 'text': {
          text += e.v
          setMessages([...base, { role: 'tutor', content: text, type, diagrams: [...figures], at }])
          break
        }
        case 'tool': {
          if (e.name === 'save_study_card') {
            const c = e.input as SaveStudyCardInput
            if (c?.front && c?.back) {
              setSuggestedCards((prev) =>
                prev.some((x) => x.front === c.front) ? prev : [...prev, c],
              )
            }
          } else if (e.name === 'assign_work') {
            const w = e.input as AssignWorkInput
            if (w?.kind) setPendingWork(w)
          } else if (e.name === 'record_mastery') {
            const m = e.input as RecordMasteryInput
            if (m?.topic && m?.level) recordMastery(subject, m.topic, m.level)
          } else if (e.name === 'show_diagram') {
            const d = e.input as ShowDiagramInput
            if (d?.spec?.kind) {
              figures.push(d)
              setMessages([...base, { role: 'tutor', content: text, type, diagrams: [...figures], at }])
            }
          }
          break
        }
        case 'error':
          failed = e.message
          break
        case 'done':
        default:
          break
      }
    })

    if (failed && !text) throw new Error(failed)
    return { text, failed, figures, at }
  }

  async function onPickPhotos(files: FileList | null) {
    if (!files?.length) return
    const room = 3 - photos.length
    const next: PreparedImage[] = []
    for (const file of Array.from(files).slice(0, Math.max(0, room))) {
      try {
        next.push(await prepareImage(file))
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not read that photo.')
      }
    }
    if (next.length) setPhotos((p) => [...p, ...next].slice(0, 3))
    if (photoRef.current) photoRef.current.value = ''
  }

  async function startSession(chosenTopic: string, opts?: { resume?: boolean; focus?: string }) {
    setTopic(chosenTopic)
    setStarted(true)
    setError(null)
    const focusHint = opts?.focus ?? focus ?? undefined
    const existing = loadMessages(subject, chosenTopic)
    if (opts?.resume && !focusHint) {
      // Show the local copy immediately, then reconcile with the cloud —
      // the transcript may have been written on another device.
      if (existing.length > 0) {
        setMessages(existing)
        setLoading(false)
      }
      const remote = await loadTutorMessages(subject, chosenTopic).catch(() => null)
      if (remote && remote.length > existing.length) {
        setMessages(remote)
        persistMessages(subject, chosenTopic, remote)
      }
      if (existing.length > 0 || (remote && remote.length > 0)) {
        setLoading(false)
        return
      }
    }
    setLoading(true)
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({
          subject: subjectLabel,
          topic: chosenTopic,
          messages: [],
          action: 'start',
          focus: focusHint,
          documents: docs,
          clarifyUsed: clarifyUsedRef.current,
          profile: buildLearnerProfile(subject),
        }),
      })
      if (!res.ok) throw new Error(await readTutorError(res))

      setSuggestedCards([])
      setPendingWork(null)
      const { text, failed, at } = await runTurn(res, [], 'lesson')
      if (failed) setError(failed)

      const initial: Message[] = [{ role: 'tutor', content: text, type: 'lesson', at }]
      setMessages(initial)
      persistMessages(subject, chosenTopic, initial)
      saveSession({ subjectId: subject, subjectName: subjectLabel, topic: chosenTopic, at: Date.now() })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the session. Try again.')
      setStarted(false)
      setTopic(null)
    } finally {
      setLoading(false)
    }
  }

  async function send() {
    if ((!input.trim() && docs.length === 0 && photos.length === 0) || loading) return
    const label =
      input.trim() ||
      (photos.length
        ? 'Here is my work — please check it.'
        : docs.length
          ? `(Attached: ${docs.map((d) => d.name).join(', ')})`
          : '')
    const userMsg: Message = {
      role: 'student',
      content: label,
      attachments: docs.map((d) => ({ name: d.name })),
      photos: photos.map((ph) => ph.preview),
      at: Date.now(),
      replyTo: replyingTo ?? undefined,
    }
    const updated = [...messages, userMsg]
    setMessages(updated)
    const docsSnapshot = [...docs]
    const photoSnapshot = [...photos]
    setInput('')
    setDocs([])
    setPhotos([])
    setReplyingTo(null)
    if (inputRef.current) inputRef.current.style.height = 'auto'
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({
          subject: subjectLabel,
          topic,
          messages: updated.map((m, i) =>
            i === updated.length - 1 && photoSnapshot.length
              ? {
                  ...m,
                  images: photoSnapshot.map((ph) => ({
                    mediaType: ph.mediaType,
                    data: ph.data,
                  })),
                }
              : m,
          ),
          action: 'respond',
          documents: docsSnapshot,
          clarifyUsed: clarifyUsedRef.current,
          profile: buildLearnerProfile(subject),
        }),
      })
      if (!res.ok) throw new Error(await readTutorError(res))

      setSuggestedCards([])
      const { text, failed, at } = await runTurn(res, updated)
      if (failed) setError(failed)

      const next: Message[] = [...updated, { role: 'tutor', content: text, at }]
      setMessages(next)
      if (topic) persistMessages(subject, topic, next)
      inputRef.current?.blur()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Message failed. Try again.')
      setMessages(messages)
      setInput(userMsg.content)
      setDocs(docsSnapshot)
      setPhotos(photoSnapshot)
    } finally {
      setLoading(false)
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void send()
    }
  }

  // ── Topic picker ──────────────────────────────────────────────────────────
  if (!started) {
    const topics = meta?.topics ?? ['General foundations']
    const started = new Set(topics.filter((t) => savedTopics[t]))
    const open = openUpTo(topics, solid, started, passed)
    const bank = questionsForSubject(subject)

    if (testing !== null) {
      return (
        <TopicTest
          topic={topics[testing]}
          questions={testFor(topics, testing, bank)}
          onPass={() => {
            savePass(subject, testing)
            setPassed(testing)
          }}
          onClose={() => setTesting(null)}
        />
      )
    }

    return (
      <main className="min-h-dvh bg-paper text-ink">
        <div className="tp">
          <header className="tp-back">
            <Link href={`/subject/${subject}`} className="ln-round press" aria-label="Back">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </header>

          <h1>
            Pick a <em>topic.</em>
          </h1>
          <Signpost />

          <div className="tp-teacher">
            <Portrait character={teacher} className="ln-face" />
            <span>
              <b>{teacher.name}</b>
              <Link href={`/cast?subject=${subject}`} className="ln-change">
                Change
              </Link>
            </span>
            <Link href={`/call/${subject}`} className="ln-call press">
              <Phone className="h-4 w-4" />
              Call
            </Link>
          </div>

          {focus && <p className="ln-alert">Starting on the question you missed.</p>}
          {error && (
            <p className="ln-alert" role="alert">
              {error}
            </p>
          )}

          <ol className="tp-path" aria-label="Choose a topic">
            {topics.map((t, idx) => {
              const saved = !!savedTopics[t]
              const right = idx % 2 === 1
              const locked = idx > open
              const state = locked ? 'tp-locked' : idx === open ? 'tp-next' : 'tp-done'
              const go = () => (locked ? setTesting(idx) : void startSession(t))
              return (
                <li key={t} className={`${state} ${right ? 'tp-right' : ''}`}>
                  <button type="button" disabled={loading} onClick={go} className="tp-stop press" aria-label={locked ? `${t}, locked. Take a test to open it` : `Start ${t}`}>
                    {locked ? <Lock className="h-7 w-7" /> : idx + 1}
                  </button>
                  <div className="tp-label">
                    <button type="button" disabled={loading} onClick={go} className="tp-name">
                      {t}
                    </button>
                    {locked && <small>Take a test to jump here</small>}
                    {idx === open && !saved && <small>You are here</small>}
                    {saved && (
                      <button type="button" disabled={loading} onClick={() => void startSession(t, { resume: true })} className="tp-resume press">
                        Resume
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </main>
    )
  }

  const canSend = Boolean(input.trim() || docs.length || photos.length) && !loading

  // ── Chat ──────────────────────────────────────────────────────────────────
  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-paper text-ink">
      {/* Header */}
      <header className="ln-top shrink-0">
        <div>
          <button
            type="button"
            onClick={() => {
              setStarted(false)
              setMessages([])
              setTopic(null)
              setError(null)
              setPendingWork(null)
              setSuggestedCards([])
            }}
            className="ln-round press"
            aria-label="Back to topics"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="ln-title">
            <b>{topic ?? subjectLabel}</b>
            <small>
              {subjectLabel} with {teacher.name}
            </small>
          </span>
          {subject !== 'english' && <Calculator />}
          <Link href={`/call/${subject}`} className="ln-round press" aria-label={`Call ${teacher.name}`}>
            <Phone className="h-5 w-5" />
          </Link>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex max-w-2xl flex-col px-3 py-4">
          {messages.map((m, i) => {
            const isStudent = m.role === 'student'
            const prev = messages[i - 1]
            const showDivider = Boolean(m.at && (!prev?.at || !sameDay(m.at, prev.at)))
            const grouped = !showDivider && i > 0 && prev.role === m.role
            const streaming = loading && i === messages.length - 1 && !isStudent

            return (
              <div key={i}>
                {showDivider && m.at && <DateDivider at={m.at} />}
                <ChatMessage
                  isStudent={isStudent}
                  tutor={teacher}
                  grouped={grouped}
                  at={m.at}
                  replyTo={m.replyTo}
                  onReply={() =>
                    setReplyingTo({
                      label: isStudent ? 'You' : teacher.name,
                      snippet: m.content.slice(0, 120),
                    })
                  }
                >
                {isStudent ? (
                  <>
                    {m.attachments && m.attachments.length > 0 && (
                      <div className="mb-1.5 flex flex-wrap gap-1.5">
                        {m.attachments.map((a) => (
                          <span
                            key={a.name}
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] text-ink-muted"
                          >
                            <FileText className="h-3 w-3" />
                            {a.name}
                          </span>
                        ))}
                      </div>
                    )}
                    {m.photos && m.photos.length > 0 && (
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        {m.photos.map((src) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={src}
                            src={src}
                            alt="Your work"
                            className="h-24 w-24 rounded-lg object-cover"
                          />
                        ))}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap text-[15px] leading-[1.5] text-ink">
                      {m.content}
                    </p>
                  </>
                ) : (
                  <div className="space-y-3">
                    <TutorBody text={m.content} streaming={streaming} />
                    {m.diagrams?.map((d, k) => (
                      <Diagram key={k} spec={d.spec} caption={d.caption} />
                    ))}
                    {!streaming && m.content && <ListenButton text={m.content} />}
                  </div>
                )}
                </ChatMessage>
              </div>
            )
          })}

          {loading && messages[messages.length - 1]?.role !== 'tutor' && (
            <ChatMessage isStudent={false} tutor={teacher} grouped={false}>
              <Thinking />
            </ChatMessage>
          )}

          {/* Work the tutor assigned — a card you tap, not a redirect */}
          {pendingWork && (
            <div className="rise rounded-2xl border border-line bg-surface p-4">
              <p
                className="text-[10.5px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: accent }}
              >
                {pendingWork.kind === 'classwork' ? 'Classwork' : 'Homework'} ready
              </p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink">{pendingWork.brief}</p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const w = pendingWork
                    setPendingWork(null)
                    openWorkFromTutor(w.kind, {
                      subjectId: subject,
                      topic: w.topic ?? topic ?? undefined,
                      brief: w.brief,
                    })
                  }}
                  className="press rounded-xl px-4 py-2.5 text-[13.5px] font-medium text-white"
                  style={{ background: accent }}
                >
                  Start {pendingWork.kind}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingWork(null)}
                  className="press rounded-xl border border-line px-4 py-2.5 text-[13.5px] font-medium text-ink-muted"
                >
                  Not now
                </button>
              </div>
            </div>
          )}

          {/* Cards the tutor offered */}
          {suggestedCards.length > 0 && (
            <div className="rise rounded-2xl border border-line bg-surface p-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Save for revision
              </p>
              <ul className="mt-2.5 space-y-2">
                {suggestedCards.map((c) => (
                  <li
                    key={c.front}
                    className="flex items-start justify-between gap-3 rounded-xl bg-sunken px-3 py-2.5"
                  >
                    <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink">
                      {c.front}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        addCard({
                          front: c.front,
                          back: c.back,
                          subject: subjectLabel,
                          source: 'tutor',
                        })
                        setSuggestedCards((s) => s.filter((x) => x.front !== c.front))
                      }}
                      className="press shrink-0 rounded-full bg-primary px-3 py-1 text-[11.5px] font-medium text-on-primary"
                    >
                      Save
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <div className="rise rounded-xl bg-wrong-soft px-3.5 py-3">
              <p className="text-[13.5px] text-wrong">{error}</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="ln-compose shrink-0 px-3 pb-safe pt-2.5">
        <div className="mx-auto max-w-2xl">
          {replyingTo && (
            <div className="mb-2 flex items-center gap-2 rounded-lg bg-sunken px-3 py-1.5">
              <Reply className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
              <p className="min-w-0 flex-1 truncate text-[12.5px] text-ink-muted">
                Replying to <span className="font-semibold">{replyingTo.label}</span> —{' '}
                {replyingTo.snippet}
              </p>
              <button
                type="button"
                aria-label="Cancel reply"
                onClick={() => setReplyingTo(null)}
                className="press flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-ink-faint hover:text-ink"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {docs.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {docs.map((d) => (
                <span
                  key={d.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-1 pl-2.5 pr-1 text-[12px] text-ink"
                >
                  <FileText className="h-3.5 w-3.5 text-ink-faint" />
                  <span className="max-w-[9rem] truncate">{d.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${d.name}`}
                    onClick={() => setDocs((prev) => prev.filter((x) => x.name !== d.name))}
                    className="press flex h-5 w-5 items-center justify-center rounded-full text-ink-faint hover:text-ink"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {photos.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {photos.map((ph, i) => (
                <span key={ph.preview} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ph.preview}
                    alt=""
                    className="h-16 w-16 rounded-lg border border-line object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    onClick={() => setPhotos((p) => p.filter((_, k) => k !== i))}
                    className="press absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-paper"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <input
            ref={photoRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={(e) => void onPickPhotos(e.target.files)}
          />

          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.csv,.json,text/plain,text/*"
            multiple
            className="hidden"
            onChange={(e) => void onPickFiles(e.target.files)}
          />

          <div className="ln-field flex items-end gap-1.5 p-1.5">
            <button
              type="button"
              onClick={() => photoRef.current?.click()}
              disabled={loading || photos.length >= 3}
              className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-faint hover:bg-sunken hover:text-ink disabled:opacity-30"
              aria-label="Take a photo of your work"
            >
              <Camera className="h-[19px] w-[19px]" />
            </button>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={loading || docs.length >= 3}
              className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-faint hover:bg-sunken hover:text-ink disabled:opacity-30"
              aria-label="Attach notes"
            >
              <Plus className="h-[19px] w-[19px]" />
            </button>

            <textarea
              ref={inputRef}
              inputMode={usesMathKeys(subject) && !abc ? 'none' : 'text'}
              onFocus={() => setPad(true)}
              onBlur={() => setPad(false)}
              value={input}
              onChange={onInputChange}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder={photos.length ? "Add a note, or just send…" : "Answer, or ask anything…"}
              disabled={loading}
              className="max-h-[120px] min-h-[40px] flex-1 resize-none bg-transparent py-2.5 text-[16px] leading-snug text-ink outline-none placeholder:text-ink-faint disabled:opacity-50"
            />

            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => void send()}
              disabled={!canSend}
              className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors"
              style={{
                background: canSend ? 'var(--primary)' : 'var(--sunken)',
                color: canSend ? 'var(--on-primary)' : 'var(--ink-faint)',
              }}
              aria-label="Send"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M12 20V4M12 4L5 11M12 4l7 7"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          {pad && usesMathKeys(subject) && !abc && (
            <MathKeys
              field={inputRef}
              value={input}
              onChange={setInput}
              onAbc={() => {
                setAbc(true)
                inputRef.current?.blur()
                setTimeout(() => inputRef.current?.focus(), 50)
              }}
            />
          )}
          {abc && usesMathKeys(subject) && (
            <button type="button" className="mt-2 text-[12.5px] font-semibold text-primary" onClick={() => setAbc(false)}>
              Maths keys
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
