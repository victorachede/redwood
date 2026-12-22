/**
 * Shares one group class between devices over the realtime channel. The device
 * that has been in longest hosts: it applies everyone's actions and sends the
 * result. With no realtime, this device hosts itself.
 */
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { realtimeClient } from '@/app/lib/realtime'
import { classReducer, freshClass, type Action, type ClassState, type Plan } from '@/app/lib/groupClass'

type Seat = { device: string; joinedAt: number; names: string[] }

const rosterFrom = (seats: Seat[]) =>
  [...seats]
    .sort((a, b) => a.joinedAt - b.joinedAt)
    .flatMap((s) => s.names.map((name, i) => ({ id: `${s.device}-${i}`, name, device: s.device })))

export function useGroupClass(room: string, names: string[] | null, plan: Plan) {
  const [state, setState] = useState<ClassState>(freshClass)
  const [host, setHost] = useState(true)
  const [device] = useState(() => Math.random().toString(36).slice(2, 10))
  const stateRef = useRef(state)
  const hostRef = useRef(true)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const planRef = useRef(plan)
  useEffect(() => {
    planRef.current = plan
  }, [plan])

  const share = useCallback((next: ClassState) => {
    stateRef.current = next
    setState(next)
    void channelRef.current?.send({ type: 'broadcast', event: 'state', payload: next })
  }, [])

  const apply = useCallback((action: Action) => share(classReducer(stateRef.current, action, planRef.current)), [share])

  useEffect(() => {
    if (!names) return
    const sb = realtimeClient()
    if (!sb) {
      // Alone on this device: the roster is just the names typed here.
      apply({ type: 'roster', students: rosterFrom([{ device, joinedAt: 0, names }]) })
      return
    }
    const me: Seat = { device, joinedAt: Date.now(), names }
    const channel = sb.channel(`class:${room}`, { config: { presence: { key: device } } })
    channelRef.current = channel
    channel
      .on('presence', { event: 'sync' }, () => {
        const seats = Object.values(channel.presenceState<Seat>()).map((e) => e[0])
        if (!seats.length) return
        const first = [...seats].sort((a, b) => a.joinedAt - b.joinedAt)[0]
        hostRef.current = first.device === device
        setHost(hostRef.current)
        // The host also re-sends, so whoever just arrived catches up.
        if (hostRef.current) apply({ type: 'roster', students: rosterFrom(seats) })
      })
      .on('broadcast', { event: 'state' }, ({ payload }) => {
        stateRef.current = payload as ClassState
        setState(payload as ClassState)
      })
      .on('broadcast', { event: 'action' }, ({ payload }) => {
        if (hostRef.current) apply(payload as Action)
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') void channel.track(me)
      })
    return () => {
      channelRef.current = null
      void sb.removeChannel(channel)
    }
  }, [room, names, device, apply])

  const send = useCallback(
    (action: Action) => {
      if (hostRef.current) apply(action)
      else void channelRef.current?.send({ type: 'broadcast', event: 'action', payload: action })
    },
    [apply],
  )

  return { state, host, device, send }
}
