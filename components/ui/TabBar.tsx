'use client'

import Link from 'next/link'
import { Mark } from '@/components/Mark'
import { usePathname } from 'next/navigation'
import { TabIcon, type TabName } from '@/components/Sketch'

const TABS: { href: string; label: string; icon: TabName; match?: string }[] = [
  { href: '/dashboard', label: 'Today', icon: 'today' },
  { href: '/learn', label: 'Learn', icon: 'learn', match: '/learn' },
  { href: '/practice/mathematics', label: 'Practice', icon: 'practice', match: '/practice' },
  { href: '/cards', label: 'Cards', icon: 'cards' },
  { href: '/settings', label: 'Me', icon: 'me' },
]

/** Bottom tabs on phones, a left rail from `md` up. */
export function TabBar() {
  const pathname = usePathname()
  const isActive = (t: (typeof TABS)[number]) =>
    t.match ? pathname.startsWith(t.match) : pathname === t.href

  // A subject's own screen is a step into Today, with its own back button.
  if (pathname.startsWith('/subject/')) return null

  return (
    <>
      {/* Mobile — fixed bottom bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-paper md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Main"
      >
        <ul className="mx-auto flex max-w-lg items-stretch">
          {TABS.map((t) => {
            const active = isActive(t)
            return (
              <li key={t.href} className="flex-1">
                <Link
                  href={t.href}
                  aria-current={active ? 'page' : undefined}
                  className="press flex h-[60px] flex-col items-center justify-center no-underline"
                >
                  <TabIcon name={t.icon} on={active} />
                  <span
                    className="text-[10.5px] font-medium transition-colors"
                    style={{ color: active ? 'var(--primary)' : 'var(--ink-muted)' }}
                  >
                    {t.label}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Desktop — left rail */}
      <nav
        className="fixed inset-y-0 left-0 z-40 hidden w-[76px] flex-col items-center gap-1 border-r border-line bg-surface py-5 md:flex lg:w-[210px] lg:items-stretch lg:px-3"
        aria-label="Main"
      >
        <Link
          href="/dashboard"
          className="mb-5 flex items-center gap-2.5 no-underline lg:px-2"
        >
          <Mark size={30} />
          <span
            className="font-display hidden text-[17px] text-ink lg:inline"
            style={{ letterSpacing: '0.04em' }}
          >
            EWIN
          </span>
        </Link>

        {TABS.map((t) => {
          const active = isActive(t)
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? 'page' : undefined}
              className="press flex items-center justify-center gap-3 rounded-xl px-2 py-3 no-underline transition-colors lg:justify-start lg:px-3"
              style={{
                background: active ? 'var(--primary-soft)' : 'transparent',
                color: active ? 'var(--primary)' : 'var(--ink-muted)',
              }}
            >
              <TabIcon name={t.icon} on={active} />
              <span className="hidden text-[14px] font-medium lg:inline">{t.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
