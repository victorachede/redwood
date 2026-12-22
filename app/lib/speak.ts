/**
 * Reading text aloud with the device's own voice.
 *
 * `onWord` reports how many words have been said, so captions and the board
 * stay with the voice. Many phone voices never report word boundaries, and
 * some browsers have no voice at all, so a timer keeps the words moving and
 * real boundaries only correct it.
 */

/** How long one word takes when the device cannot tell us. About 150 a minute. */
export const WORD_MS = 400

export type Speaking = { done: Promise<void>; cancel: () => void }

/** Call from a tap. Some phones refuse speech that was never started by one. */
export function unlockSpeech() {
  try {
    window.speechSynthesis?.speak(new SpeechSynthesisUtterance(' '))
  } catch {
    /* no speech engine */
  }
}

export function speak(
  text: string,
  { rate = 0.9, pitch = 1, onWord }: { rate?: number; pitch?: number; onWord?: (n: number) => void } = {},
): Speaking {
  const words = text.split(' ')
  const perWord = WORD_MS * (0.9 / rate)
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
  let shown = 0
  let finish: () => void = () => {}
  let over = false
  let timer: ReturnType<typeof setInterval> | undefined
  let guard: ReturnType<typeof setTimeout> | undefined

  const done = new Promise<void>((resolve) => {
    finish = () => {
      if (over) return
      over = true
      clearInterval(timer)
      clearTimeout(guard)
      resolve()
    }
  })

  const report = (n: number) => {
    if (over || n <= shown) return
    shown = Math.min(n, words.length)
    onWord?.(shown)
  }

  let voiced = false
  timer = setInterval(() => {
    // With a real voice the last words wait for it to finish.
    report(voiced ? Math.min(shown + 1, words.length - 1) : shown + 1)
    if (!voiced && shown >= words.length) finish()
  }, perWord)

  if (synth) {
    try {
      const u = new SpeechSynthesisUtterance(text)
      u.rate = rate
      u.pitch = pitch
      const voices = synth.getVoices()
      u.voice =
        voices.find((v) => /en[-_]NG/i.test(v.lang)) ??
        voices.find((v) => /en[-_](GB|ZA|KE)/i.test(v.lang)) ??
        voices.find((v) => /^en/i.test(v.lang)) ??
        null
      u.onstart = () => {
        voiced = true
        // In case the engine never says it has ended.
        guard = setTimeout(finish, words.length * perWord * 2 + 3000)
      }
      u.onboundary = (e) => {
        if (e.name === 'word') report(text.slice(0, e.charIndex).split(' ').length)
      }
      u.onend = () => {
        report(words.length)
        finish()
      }
      u.onerror = () => {
        voiced = false
      }
      synth.speak(u)
    } catch {
      voiced = false
    }
  }

  return {
    done,
    cancel: () => {
      finish()
      try {
        synth?.cancel()
      } catch {
        /* no speech engine */
      }
    },
  }
}
