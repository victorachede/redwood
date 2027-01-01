'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SUBJECTS } from '@/app/lib/subjects'
import { Portrait } from '@/components/cast/Portrait'
import { getCharacter, defaultTeacher } from '@/app/lib/cast'
import { ROOM_MATES } from '@/app/lib/roomMates'
import { canJoinRoom, watchRoomCount } from '@/app/lib/rooms'
import { TINTS } from '@/components/Poster'
import { Ink } from '@/components/Ink'
import { HandsUp } from '@/components/DuoArt'
import '@/components/pick.css'
import '@/components/duo.css'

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
    <main className="pk">
      <div className="pk-in">
        <div className="pk-bar">
          <Link href="/dashboard" className="pk-back press" aria-label="Back">
            <Ink name="back" />
          </Link>
        </div>
        <h1>
          Study <em>together.</em>
        </h1>
        <HandsUp />

        {!joinable && (
          <>
            <p className="pk-sub">Sign in to join a room</p>
            <Link href="/signup" className="pk-go press">
              Create an account
            </Link>
          </>
        )}

        <h2 className="gc-head">Group classes</h2>
        <ul className="gc-rooms">
          {SUBJECTS.map((s, i) => (
            <li key={s.id}>
              <Link href={`/class/${s.id}`} className="press" style={{ background: TINTS[i] }}>
                <Portrait character={defaultTeacher(s.id)} className="gc-face" />
                <span>
                  <b>{s.name}</b>
                  <small>With {defaultTeacher(s.id).name}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="gc-head">Rooms</h2>
        <ul className="gc-rooms">
          {SUBJECTS.map((s, i) => {
            const n = counts[s.id] ?? 0
            const mate = getCharacter(ROOM_MATES[s.id].id)
            return (
              <li key={s.id}>
                <Link href={`/rooms/${s.id}`} className="press" style={{ background: TINTS[i] }}>
                  {mate && <Portrait character={mate} className="gc-face" />}
                  <span>
                    <b>{s.name}</b>
                    <small>{n === 0 ? `${mate?.name} (AI) is holding a seat` : n === 1 ? '1 person studying' : `${n} people studying`}</small>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
