'use client'

import { useEffect, useRef, useState } from 'react'
import { speak, unlockSpeech, type Speaking } from '@/app/lib/speak'
import { Ink } from '@/components/Ink'
import { Squiggle } from '@/components/Wave'

/** Markdown and symbols a voice would otherwise spell out. */
function spoken(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#`>$|]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Reads a teacher's message aloud, for students who would rather listen. */
export function ListenButton({ text }: { text: string }) {
  const [playing, setPlaying] = useState(false)
  const current = useRef<Speaking | null>(null)
  const run = useRef(0)

  const stop = () => {
    run.current++
    current.current?.cancel()
    setPlaying(false)
  }

  useEffect(
    () => () => {
      run.current++
      current.current?.cancel()
    },
    [],
  )

  async function play() {
    unlockSpeech()
    const id = ++run.current
    setPlaying(true)
    // A sentence at a time: some browsers cut long passages off.
    for (const sentence of spoken(text).split(/(?<=[.!?])\s+/)) {
      if (run.current !== id || !sentence) break
      current.current = speak(sentence)
      await current.current.done
    }
    if (run.current === id) setPlaying(false)
  }

  return (
    <button type="button" onClick={playing ? stop : play} className="ls-chip press" aria-pressed={playing}>
      <b>
        <Ink name={playing ? 'pause' : 'play'} size={22} />
      </b>
      <Squiggle on={playing} />
      {playing ? 'Stop' : 'Listen'}
    </button>
  )
}
