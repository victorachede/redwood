/**
 * Where a crash on a student's phone gets written down, so it shows up in the
 * server logs. Takes the page and the error text only, cut short; nothing about
 * who was using it.
 */
export async function POST(req: Request) {
  const raw = (await req.text()).slice(0, 2000)
  try {
    const { path, message, stack } = JSON.parse(raw) as Record<string, unknown>
    console.error('client crash', JSON.stringify({ path, message, stack }))
  } catch {
    /* not ours */
  }
  return new Response(null, { status: 204 })
}
