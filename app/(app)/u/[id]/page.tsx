'use client'

import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { AppHeader } from '@/components/ui/AppHeader'
import { Avatar } from '@/components/ui/Avatar'
import { Medal } from '@/components/ui/Medal'
import { StreakFlame } from '@/components/StreakFlame'
import { colorForName } from '@/app/lib/avatar'
import { fetchProfile, type StudentProfile } from '@/app/lib/leaderboard'
import { leagueFor } from '@/app/lib/leagues'

/** A student as other students see them: first name, flame and scores. */
export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [profile, setProfile] = useState<StudentProfile | 'private' | null | undefined>(undefined)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let live = true
    void fetchProfile(id).then((p) => {
      if (live) setProfile(p)
    })
    return () => {
      live = false
    }
  }, [id])

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: 'My EWIN flame', url })
      else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // Closing the share sheet is not an error.
    }
  }

  const p = typeof profile === 'object' ? profile : null
  const league = p ? leagueFor(p.weekCorrect) : null

  return (
    <main className="min-h-dvh bg-paper text-ink">
      <AppHeader title="Profile" back="/leaderboard" />
      <div className="mx-auto max-w-md px-4 pb-10 pt-6">
        {profile === undefined && <div className="skeleton h-[320px] rounded-2xl" />}

        {(profile === 'private' || profile === null) && (
          <div className="py-10 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/audience-hands.svg" alt="" className="mx-auto h-[110px]" />
            <p className="mt-4 text-[14.5px] text-ink-muted">
              {profile === null ? 'Could not load this profile just now.' : 'This student keeps their profile private.'}
            </p>
          </div>
        )}

        {p && league && (
          <>
            <section className="sticker profile-top" style={{ '--sticker': league.colour } as React.CSSProperties}>
              <Avatar name={p.name} size={92} color={p.avatarColor ?? colorForName(p.name)} />
              <h2 className="mt-3 font-display text-[28px] font-extrabold leading-tight">{p.name}</h2>
              <p className="text-[12.5px] text-ink-muted">
                Joined {new Date(p.joined).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' })}
              </p>
            </section>

            <section className="sticker profile-flame" style={{ '--sticker': '#e4503a' } as React.CSSProperties}>
              <StreakFlame lit={p.streak > 0} size={104} />
              <div>
                <p className="tnum font-display text-[60px] font-extrabold leading-none">{p.streak}</p>
                <p className="font-display text-[17px] font-bold">day streak</p>
              </div>
            </section>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="sticker profile-stat" style={{ '--sticker': league.colour } as React.CSSProperties}>
                <Medal league={league} size={46} />
                <b>{league.name}</b>
                <span>{p.weekCorrect} right this week</span>
              </div>
              <div className="sticker profile-stat" style={{ '--sticker': '#a9d5b5' } as React.CSSProperties}>
                <b className="tnum text-[34px]">{p.allCorrect}</b>
                <span>right answers in all</span>
                {p.allTotal > 0 && <span>{Math.round((100 * p.allCorrect) / p.allTotal)}% accuracy</span>}
              </div>
            </div>

            {p.isMe && !p.onBoard && (
              <p className="mt-4 text-center text-[13px] text-ink-muted">
                Only you can see this. <Link href="/leaderboard" className="font-semibold text-primary">Join the board</Link> to show it to others.
              </p>
            )}
            {p.isMe && p.onBoard && (
              <button type="button" onClick={share} className="press mt-5 w-full rounded-full bg-primary py-3.5 text-[15px] font-semibold text-on-primary">
                {copied ? 'Link copied' : 'Share my profile'}
              </button>
            )}
          </>
        )}
      </div>
    </main>
  )
}
