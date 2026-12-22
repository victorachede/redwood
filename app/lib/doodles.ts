/**
 * Ewin's drawings: flat colour, a heavy ink line that wobbles a little, a white
 * glint and a few loose marks. Each is the inside of a 100×100 SVG. `var(--c)`
 * is the colour the caller gives; anything with class "x" is dropped when the
 * drawing is too small to carry it.
 */
export const INK = '#1a1714'

const line = (body: string, width = 4) =>
  `<g stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g>`
const glint = (d: string) => `<path d="${d}" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`
const extra = (body: string) => `<g class="x">${line(body, 3)}</g>`

const FLAME = 'M48 6C53 19 65 24 70 37C74 34 75 29 74 24C85 35 90 49 87 64C84 83 69 94 50 94C30 94 14 82 13 63C12 50 18 40 27 33C26 41 29 47 35 49C31 31 37 16 48 6Z'
const FLAME_IN = 'M53 43C55 55 70 61 69 75C68 85 60 90 50 90C40 90 31 84 31 74C31 66 36 61 41 56C41 62 43 66 47 67C45 57 47 50 53 43Z'
const FLAME_CORE = 'M51 66C54 73 60 75 60 81C60 86 56 89 50 89C44 89 41 86 41 81C41 76 45 74 46 70C47 72 48 73 49 73C49 70 50 68 51 66Z'

/** A five-point star centred on (x, y). */
function star(x: number, y: number, r: number, fill = '#fff') {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const d = i % 2 ? r * 0.46 : r
    return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`
  })
  return `<path d="M${points.join('L')}Z" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`
}

const ribbon = (left: string, right: string) =>
  `<path d="M22 5L38 5L53 36L39 43Z" fill="${left}"/><path d="M78 5L62 5L47 36L61 43Z" fill="${right}"/>` +
  line('<path d="M22 5L38 5L53 36L39 43Z"/><path d="M78 5L62 5L47 36L61 43Z"/>')

const DISC = 'M50 35C68 34 80 47 80 64C81 81 67 94 50 94C33 95 20 81 20 65C19 48 33 36 50 35Z'
const medal = (colour: string, inner: string, ornament: string) =>
  ribbon('#e4503a', '#3b6fd4') +
  `<path d="${DISC}" fill="${colour}"/>` + line(`<path d="${DISC}"/>`) +
  `<circle cx="50" cy="65" r="21" fill="${inner}" stroke="${INK}" stroke-width="3"/>` +
  ornament + glint('M27 57C29 50 33 46 38 43')

export const DOODLES = {
  flame:
    `<path d="${FLAME}" fill="#f4623a"/><path d="${FLAME_IN}" fill="#ffc23d"/><path d="${FLAME_CORE}" fill="#fff6da"/>` +
    line(`<path d="${FLAME}"/>`, 4.4) + line(`<path d="${FLAME_IN}"/>`, 3) +
    glint('M22 62C22 55 25 50 28 47') +
    extra('<path d="M10 24l6 6M8 40h7M90 14l-5 7M94 30l-8 3"/>'),
  emberOff:
    `<path d="${FLAME}" fill="#ece7db"/><path d="${FLAME_IN}" fill="#faf8f1"/>` +
    `<g stroke="#8b8577" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${FLAME}"/><path d="${FLAME_IN}" stroke-width="3"/><g class="x" stroke-width="3"><path d="M79 6h10l-10 10h10M66 2h6l-6 6h6"/></g></g>`,
  bronze: medal('#e08a50', '#f4bd92', star(50, 65, 14)),
  silver: medal('#aab8c6', '#e3e9ef', star(50, 58, 10) + star(40, 72, 8) + star(60, 72, 8)),
  gold:
    ribbon('#e4503a', '#3b6fd4') +
    `<path d="M50 31l8 7 11-2 3 11 10 5-4 11 4 11-10 5-3 11-11-2-8 8-8-8-11 2-3-11-10-5 4-11-4-11 10-5 3-11 11 2Z" fill="#f6b92c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<circle cx="50" cy="63" r="20" fill="#ffdf7e" stroke="${INK}" stroke-width="3"/>` + star(50, 63, 14) +
    glint('M27 54C29 49 32 47 35 45') + extra('<path d="M10 40l7 4M8 58h8M90 40l-7 4M92 58h-8"/>'),
  diamond:
    `<path d="M26 18L74 17L94 41L50 91L6 40Z" fill="#6cc6ec"/>` +
    `<path d="M36 41L50 91L65 41Z" fill="#b9e8fa"/><path d="M26 18L36 41L6 40Z" fill="#a5def5"/><path d="M74 17L65 41L50 18Z" fill="#d9f3fd"/>` +
    line('<path d="M26 18L74 17L94 41L50 91L6 40Z"/>', 4.4) +
    line('<path d="M6 40C36 42 66 40 94 41M26 18L36 41L50 18L65 41L74 17M36 41L50 91L65 41"/>', 2.8) +
    glint('M17 37L27 25') + extra('<path d="M50 3v7M15 8l5 6M85 7l-5 7M92 70v10M87 75h10M11 66v8M7 70h8"/>'),
  crown:
    `<path d="M16 74L9 31L32 49L50 17L68 49L91 30L84 74C62 78 38 78 16 74Z" fill="#f6b92c"/>` +
    line('<path d="M16 74L9 31L32 49L50 17L68 49L91 30L84 74C62 78 38 78 16 74Z"/><path d="M17 74L19 86C40 90 62 90 81 86L83 74"/>', 4.4) +
    `<g stroke="${INK}" stroke-width="3.2"><circle cx="9" cy="27" r="6" fill="#e4503a"/><circle cx="50" cy="12" r="6.5" fill="#6cc6ec"/><circle cx="91" cy="26" r="6" fill="#e4503a"/><circle cx="50" cy="62" r="7" fill="#e4503a"/></g>` +
    glint('M21 66L18 49'),
  nice:
    `<path d="M9 48h18v42H10Z" fill="#3b6fd4"/><path d="M27 52C40 46 45 33 46 17C47 8 61 9 62 21C63 29 60 37 58 43L82 43C93 43 93 56 84 58C92 61 91 72 82 73C87 77 85 86 76 86C77 91 72 94 66 93C52 93 40 91 27 85Z" fill="#ffd9a8"/>` +
    line('<path d="M9 48h18v42H10Z"/><path d="M27 52C40 46 45 33 46 17C47 8 61 9 62 21C63 29 60 37 58 43L82 43C93 43 93 56 84 58C92 61 91 72 82 73C87 77 85 86 76 86C77 91 72 94 66 93C52 93 40 91 27 85Z"/><path d="M84 58L68 58M82 73L68 72M76 86L66 85"/>') +
    extra('<path d="M26 12l6 8M15 26l10 4M74 10l-6 10M88 24l-9 6"/>'),
  keep:
    `<path d="M31 61C18 66 10 79 8 93C21 90 34 84 41 71Z" fill="#ffc23d"/><path d="M35 46L17 49L11 67L29 57Z" fill="#e4503a"/><path d="M55 68L52 90L68 82L69 60Z" fill="#e4503a"/>` +
    `<path d="M88 10C62 11 42 27 29 56L45 73C73 61 89 39 88 10Z" fill="#fff"/><path d="M88 10C77 10 68 13 60 18L81 39C86 31 88 21 88 10Z" fill="#e4503a"/>` +
    `<circle cx="59" cy="42" r="10" fill="#6cc6ec"/>` +
    line('<path d="M31 61C18 66 10 79 8 93C21 90 34 84 41 71Z"/><path d="M35 46L17 49L11 67L29 57"/><path d="M55 68L52 90L68 82L69 60"/><path d="M88 10C62 11 42 27 29 56L45 73C73 61 89 39 88 10Z"/><path d="M60 18L81 39"/><circle cx="59" cy="42" r="10"/>') +
    extra('<path d="M10 33l12-8M36 95l8-8M93 58l-7 8"/>'),
  done:
    `<path d="M32 62L22 94L36 88L45 96L52 68ZM68 62L78 94L64 88L55 96L48 68Z" fill="#3b6fd4"/>` +
    line('<path d="M32 62L22 94L36 88L45 96L52 68M68 62L78 94L64 88L55 96L48 68"/>') +
    `<path d="M50 4l9 8 12-2 4 11 11 6-4 11 6 10-9 8 0 12-12 2-7 10-10-5-10 5-7-10-12-2 0-12-9-8 6-10-4-11 11-6 4-11 12 2Z" fill="#41b883" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<circle cx="50" cy="41" r="22" fill="#fff" stroke="${INK}" stroke-width="3"/>` + line('<path d="M39 41L47 50L63 32"/>', 6.5),
  target:
    `<circle cx="45" cy="55" r="39" fill="#e4503a"/><circle cx="45" cy="55" r="27" fill="#fff"/><circle cx="45" cy="55" r="15" fill="#e4503a"/>` +
    line('<circle cx="45" cy="55" r="39"/><circle cx="45" cy="55" r="27"/><circle cx="45" cy="55" r="15"/>', 3.6) +
    line('<path d="M46 54L85 15"/>', 5) +
    `<path d="M75 25L74 11L85 4L85 15L96 15L89 26Z" fill="#ffc23d" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    line('<path d="M46 54L57 50M46 54L50 43"/>', 4),
  cards:
    `<path d="M8 30L42 18L60 76L26 88Z" fill="#f4623a"/><path d="M58 18L92 30L73 88L40 76Z" fill="#41b883"/>` +
    line('<path d="M8 30L42 18L60 76L26 88Z"/><path d="M58 18L92 30L73 88L40 76Z"/>') +
    `<path d="M30 12H70C73 12 74 14 74 17V79C74 82 72 84 69 84H31C28 84 26 82 26 79V16C26 14 27 12 30 12Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    line('<path d="M40 37C41 25 61 25 61 37C61 47 50 45 50 56"/><path d="M50 68v1"/>', 6),
  // ── Subjects ────────────────────────────────────────────────────────
  mathematics:
    `<path d="M10 90L12 16L84 89Z" fill="var(--c)"/><path d="M27 73L28 50L50 73Z" fill="#fff"/>` +
    line('<path d="M10 90L12 16L84 89Z"/><path d="M27 73L28 50L50 73Z"/>') +
    line('<path d="M12 32h7M12 45h10M11 58h7M11 72h10"/>', 3) +
    `<path d="M80 8L92 18L62 58L50 62L51 49Z" fill="#ffc23d" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
    line('<path d="M72 18L84 28"/>', 3.2),
  physics:
    `<path d="M14 14H36V52C36 70 64 70 64 52V14H86V53C86 101 14 101 14 53Z" fill="var(--c)"/>` +
    `<path d="M14 14H36V30H14ZM64 14H86V30H64Z" fill="#fff"/>` +
    line('<path d="M14 14H36V52C36 70 64 70 64 52V14H86V53C86 101 14 101 14 53Z"/><path d="M14 30H36M64 30H86"/>', 4.4) +
    glint('M23 42C22 62 28 74 36 79') +
    extra('<path d="M50 6l-5 11h9l-5 12M5 8l5 5M95 8l-5 5"/>'),
  chemistry:
    `<path d="M40 10V38C24 45 15 58 18 72C22 87 35 93 50 93C65 93 78 87 82 72C85 58 76 45 60 38V10Z" fill="#fff"/>` +
    `<path d="M19 62C30 55 40 70 54 64C64 60 72 58 81 62C85 82 68 93 50 93C32 93 15 82 19 62Z" fill="var(--c)"/>` +
    line('<path d="M40 10V38C24 45 15 58 18 72C22 87 35 93 50 93C65 93 78 87 82 72C85 58 76 45 60 38V10"/><path d="M33 10h34"/><path d="M19 62C30 55 40 70 54 64C64 60 72 58 81 62"/>', 4.4) +
    `<g fill="#fff" stroke="${INK}" stroke-width="2.6"><circle cx="39" cy="77" r="5"/><circle cx="60" cy="80" r="3.5"/><circle cx="52" cy="50" r="4"/></g>` +
    extra('<path d="M74 14l8-6M76 27h11M20 24l-8-5"/>'),
  biology:
    `<path d="M20 80C10 40 38 11 91 9C93 56 68 89 20 80Z" fill="var(--c)"/><path d="M20 80C42 56 62 36 91 9C93 56 68 89 20 80Z" fill="#8fd6a8"/>` +
    line('<path d="M20 80C10 40 38 11 91 9C93 56 68 89 20 80Z"/><path d="M9 93C30 68 52 45 78 22"/>', 4.4) +
    line('<path d="M37 64L35 45M50 50L51 31M63 37L67 24M37 64L57 66M50 50L72 50M63 37L79 34"/>', 3) +
    extra('<path d="M10 30v9M6 34h9M84 80v10M79 85h10"/>'),
  english:
    `<path d="M50 30C38 20 20 20 8 25V82C22 77 38 78 50 87Z" fill="#fff"/><path d="M50 30C62 20 80 20 92 25V82C78 77 62 78 50 87Z" fill="#fff"/>` +
    `<path d="M8 82V89C22 85 38 86 50 94C62 86 78 85 92 89V82C78 77 62 78 50 87C38 78 22 77 8 82Z" fill="var(--c)"/>` +
    line('<path d="M50 30C38 20 20 20 8 25V82C22 77 38 78 50 87C62 78 78 77 92 82V25C80 20 62 20 50 30V87"/><path d="M8 82V89C22 85 38 86 50 94C62 86 78 85 92 89V82"/>') +
    line('<path d="M18 39C26 37 33 38 40 42M18 52C26 50 33 51 40 55M18 65C26 63 33 64 40 68M60 42C67 38 74 37 82 39M60 55C67 51 74 50 82 52"/>', 3) +
    extra('<path d="M50 6v9M33 9l5 8M67 9l-5 8"/>'),
  economics:
    `<g fill="var(--c)" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round">` +
    [
      [14, 68, 2],
      [40, 50, 3],
      [66, 32, 5],
    ]
      .map(([x, top]) => `<path d="M${x - 10} ${top + 6}V88C${x - 10} 96 ${x + 14} 96 ${x + 14} 88V${top + 6}Z"/><ellipse cx="${x + 2}" cy="${top + 6}" rx="12" ry="6" fill="#ffc23d"/>`)
      .join('') +
    `</g>` + line('<path d="M5 79C9 84 23 84 28 79M31 68C35 73 49 73 54 68M31 80C35 85 49 85 54 80M57 54C61 59 75 59 80 54M57 68C61 73 75 73 80 68M57 80C61 85 75 85 80 80"/>', 2.6) +
    line('<path d="M9 45C26 43 36 25 52 24C58 24 62 17 72 11"/><path d="M60 8h14v14"/>', 4.4),
}

export type DoodleName = keyof typeof DOODLES
