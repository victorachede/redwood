'use client'

import { useEffect, type CSSProperties, type RefObject } from 'react'

/**
 * Entrances. Anything marked `data-show` stays tucked away until it scrolls
 * into view, and tucks away again once it is gone, so it performs every time.
 * Without JavaScript, or with reduced motion, everything is simply there.
 */
export function useShowtime(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.classList.add('lpx-live')
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.15) e.target.setAttribute('data-in', '')
          else if (!e.isIntersecting) e.target.removeAttribute('data-in')
        }
      },
      { threshold: [0, 0.15] },
    )
    el.querySelectorAll('[data-show]').forEach((node) => seen.observe(node))
    return () => {
      seen.disconnect()
      el.classList.remove('lpx-live')
    }
  }, [root])
}

/** A line of a headline whose words land one after another. */
export function Words({ text, from = 0, accent }: { text: string; from?: number; accent?: boolean }) {
  return (
    <span className={accent ? 'lpx-words lpx-accent' : 'lpx-words'} data-show="">
      {text.split(' ').map((word, n) => (
        <span key={n}>
          <span className="lpx-word" style={{ '--i': from + n } as CSSProperties}>
            {word}
          </span>{' '}
        </span>
      ))}
    </span>
  )
}

const CONFETTI = ['#3547d6', '#ffcb45', '#ff9e7d', '#6fd39b', '#161613', '#8fc2ff']

/** Throws paper out of the middle of `host`, which must be positioned. */
export function burst(host: HTMLElement | null, count = 36) {
  if (!host || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const reach = Math.min(host.offsetWidth, 420) / 2 - 14
  for (let n = 0; n < count; n++) {
    const bit = document.createElement('i')
    const angle = (n / count) * Math.PI * 2 + Math.random() * 0.5
    const far = reach * (0.45 + Math.random() * 0.55)
    bit.className = n % 3 ? 'lpx-bit' : 'lpx-bit lpx-bit-round'
    bit.style.background = CONFETTI[n % CONFETTI.length]
    bit.style.setProperty('--x', `${Math.cos(angle) * far}px`)
    bit.style.setProperty('--y', `${Math.sin(angle) * far}px`)
    bit.style.setProperty('--r', `${Math.random() * 720 - 360}deg`)
    bit.addEventListener('animationend', () => bit.remove())
    host.appendChild(bit)
  }
}

/** A slanted tape of words that keeps running. Decoration only. */
export function Ribbon({ words, back, className = '' }: { words: string[]; back?: boolean; className?: string }) {
  // Twice over, so the loop has no seam. Drawn by CSS from the attribute.
  const line = `${words.join('  ✦  ')}  ✦  `
  return (
    <div className={`lpx-ribbon ${back ? 'lpx-ribbon-back' : ''} ${className}`} data-line={line + line} aria-hidden />
  )
}
