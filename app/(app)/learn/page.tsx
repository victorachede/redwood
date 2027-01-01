import Link from 'next/link'
import { Way } from '@/components/Sketch'
import '@/components/pick.css'

export const metadata = { title: 'Learn' }

const WAYS = [
  { href: '/spot', name: 'spot', title: 'Spot the mistake', note: 'Find where Chidi went wrong' },
  { href: '/listen', name: 'listen', title: 'Listen', note: 'Hear a short lesson' },
  { href: '/rooms', name: 'group', title: 'Group class', note: 'Learn with friends' },
] as const

export default function LearnPage() {
  return (
    <main className="pk">
      <div className="pk-in">
        <h1>
          Learn <em>your way.</em>
        </h1>
        <ul className="pk-ways">
          {WAYS.map((w) => (
            <li key={w.href}>
              <Link href={w.href} className="press">
                <Way name={w.name} />
                <b>{w.title}</b>
                <span>{w.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
