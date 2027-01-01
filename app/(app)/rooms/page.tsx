'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AppHeader } from '@/components/ui/AppHeader'
import { SubjectIcon } from '@/components/SubjectIcon'
import { SUBJECTS } from '@/app/lib/subjects'
import { Portrait } from '@/components/cast/Portrait'
import { getCharacter, defaultTeacher } from '@/app/lib/cast'
import { ROOM_MATES } from '@/app/lib/roomMates'
import { canJoinRoom, watchRoomCount } from '@/app/lib/rooms'
import { Poster, TINTS } from '@/components/Poster'

/**
 * A room for each subject, populated live via Supabase Presence — see
 * app/lib/rooms.ts for why nothing here is persisted.
 */
export default function RoomsPage() {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [joinable, setJoinable] = useState(true)

  useEffect(() => {
    setJoinable(canJoinRoom())
    const stops = SUBJECTS.map((s) =>
      watchRoomCount(s.id, (n) => setCounts((prev) => ({ ...prev, [s.id]: n }))),
    )
    return () => stops.forEach((stop) => stop())
  }, [])

  return (
    <main className="bg-paper text-ink">
      <AppHeader title="Study rooms" back="/dashboard" />

      <div className="po-page">
        <div className="mb-6">
          <Poster art="table" tint="#ffefc0" title="Study together" />
        </div>

        {!joinable && (
          <section className="po-box mb-6 p-5 text-center">
            <p className="text-[14.5px] font-medium text-ink">Sign in to join a room</p>
            <Link
              href="/signup"
              className="press mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-[13.5px] font-semibold text-on-primary no-underline"
            >
              Create an account
            </Link>
          </section>
        )}

        <div className="mb-5">
          <h3 className="po-head">Group classes</h3>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {SUBJECTS.map((s) => (
              <Link key={s.id} href={`/class/${s.id}`} className="po-tile press" style={{ background: TINTS[SUBJECTS.indexOf(s)] }}>
                <Portrait character={defaultTeacher(s.id)} className="dash-face dash-face-lg" />
                <span className="text-[12px] font-bold leading-tight">{s.name}</span>
              </Link>
            ))}
          </div>
        </div>

        <h3 className="po-head">Rooms</h3>
        <div className="flex flex-col gap-2.5">
          {SUBJECTS.map((s) => {
            const n = counts[s.id] ?? 0
            return (
              <Link
                key={s.id}
                href={`/rooms/${s.id}`}
                className="po-box press flex items-center gap-3.5 p-3.5 no-underline"
                style={{ background: TINTS[SUBJECTS.indexOf(s)] }}
              >
                <SubjectIcon icon={s.icon} accent={s.accent} size={40} tone="solid" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-semibold text-ink">{s.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-ink-muted">
                    {n === 0 ? `${getCharacter(ROOM_MATES[s.id].id)?.name} (AI) is holding a seat` : n === 1 ? '1 person studying' : `${n} people studying`}
                  </p>
                </div>
                {n === 0 && getCharacter(ROOM_MATES[s.id].id) && (
                  <Portrait character={getCharacter(ROOM_MATES[s.id].id)!} className="dash-face" />
                )}
                {n > 0 && (
                  <span
                    aria-hidden
                    className="flex h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: 'var(--correct)' }}
                  />
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </main>
  )
}
