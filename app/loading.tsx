import { Writing } from '@/components/PageArt'
import '@/components/pages.css'

export default function Loading() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-paper px-5" aria-busy="true">
      <div className="w-full max-w-sm">
        <span className="sr-only">Loading</span>
        <Writing />
      </div>
    </main>
  )
}
