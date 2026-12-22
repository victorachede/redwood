'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile } from '@/app/lib/auth'
import { SUBJECTS } from '@/app/lib/subjects'
import { SubjectIcon } from '@/components/SubjectIcon'
import { AuthShell } from '@/components/AuthShell'

export default function OnboardingPage() {
  const router = useRouter()
  const [subjects, setSubjects] = useState<string[]>([])

  function finish(patch: { focusSubjects?: string[] }) {
    updateProfile(patch)
    router.push('/dashboard')
  }

  function toggleSubject(id: string) {
    setSubjects((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }

  return (
    <AuthShell
      title="Pick your JAMB subjects"
      subtitle="They'll show first on your dashboard — every subject stays free to study anytime."
      footer={
        <button
          type="button"
          onClick={() => finish({})}
          className="font-semibold text-primary no-underline hover:underline"
        >
          Skip for now
        </button>
      }
    >
      <div className="mt-8 grid grid-cols-2 gap-2.5">
        {SUBJECTS.map((s) => {
          const on = subjects.includes(s.id)
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => toggleSubject(s.id)}
              className={`press flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                on ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:border-line-strong'
              }`}
            >
              <SubjectIcon icon={s.icon} accent={s.accent} size={30} tone="solid" />
              <span className={`text-[13.5px] font-semibold ${on ? 'text-primary' : 'text-ink'}`}>
                {s.name}
              </span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => finish({ focusSubjects: subjects })}
        className="press mt-6 w-full rounded-full bg-primary py-3.5 text-[15px] font-semibold text-on-primary"
      >
        Let&rsquo;s go
      </button>
    </AuthShell>
  )
}
