/**
 * The arithmetic behind the on-screen calculator. A small parser rather than
 * eval, so only sums can ever run.
 *
 * Understands + − × ÷, brackets-free input, √, % and a leading minus, with
 * × and ÷ before + and −.
 */
export function calculate(expression: string): number | null {
  const tokens = expression.match(/\d*\.?\d+|[+−×÷√%]/g)
  if (!tokens || tokens.join('') !== expression.replace(/\.(?=$|[+−×÷])/g, '')) return null
  let i = 0

  const value = (): number => {
    const t = tokens[i++]
    if (t === '−') return -value()
    if (t === '√') return Math.sqrt(value())
    let n = t === undefined ? NaN : Number(t)
    while (tokens[i] === '%') {
      i++
      n /= 100
    }
    return n
  }
  const product = (): number => {
    let n = value()
    while (tokens[i] === '×' || tokens[i] === '÷') n = tokens[i++] === '×' ? n * value() : n / value()
    return n
  }

  let total = product()
  while (tokens[i] === '+' || tokens[i] === '−') total = tokens[i++] === '+' ? total + product() : total - product()
  // Trim the float noise that would show 0.1 + 0.2 as 0.30000000000000004.
  return i === tokens.length && Number.isFinite(total) ? Number(total.toPrecision(12)) : null
}
