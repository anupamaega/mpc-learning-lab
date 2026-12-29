export type Curve = { a: number; b: number; c: number }
export type Problem = Curve & {
  id: string
  difficulty: string
  roots: number[]
  discriminant: number
  equation: string
  factorization: string
}

function parseAnswer(raw: string) {
  if (raw.length > 64) return null
  const parts = raw.replaceAll('−', '-').split(',').map(s => s.trim())
  if (parts.length > 2 || !parts.every(s => /^[+-]?[0-9]{1,4}$/.test(s))) return null
  return parts.map(Number)
}

export function check(roots: number[], raw: string) {
  const values = parseAnswer(raw)
  if (!values) return 'invalid'
  if (new Set(values).size < values.length) return 'duplicate'
  if (values.some(v => !roots.includes(v))) return 'incorrect'
  return values.length === roots.length ? 'correct' : 'missing'
}

export const valueAt = ({a, b, c}: Curve, x: number) => (a * x + b) * x + c
// Supplement the API's answer code with a concrete point on this curve.
// Repeating a wrong number needs a different hint from repeating a root.
export function firstMiss(curve: Curve, raw: string) {
  for (const x of parseAnswer(raw) ?? []) {
    const y = valueAt(curve,x)
    if (y !== 0) return {x,y}
  }
  return null
}

export const tidy = (n: number) => Number(n.toFixed(2)).toString()

export function analyze(q: Curve) {
  const {a, b, c} = q
  if (a === 0) throw new RangeError('The quadratic coefficient must be nonzero')
  const d = b * b - 4 * a * c
  const h = -b / (2 * a)
  const k = valueAt(q, h)
  const offset = Math.sqrt(Math.max(0, d)) / (2 * Math.abs(a))
  const roots = d < 0 ? [] : d === 0 ? [h] : [h - offset, h + offset]
  // Frame the origin, vertex and every real intercept. Keep the scale useful
  // for narrow parabolas such as (x - 2)^2 as well as wider ones.
  const left = Math.floor(Math.min(-1, h - Math.max(3, offset + 1)))
  const right = Math.ceil(Math.max(1, h + Math.max(3, offset + 1)))
  const pad = Math.max(2, Math.abs(k) * 0.35)
  const bottom = Math.floor(Math.min(0, k) - (a > 0 ? pad : 2 * pad))
  const top = Math.ceil(Math.max(0, k) + (a > 0 ? 2 * pad : pad))
  return {h, k, roots, d, left, right, bottom, top}
}

export function polynomial({a,b,c}: Curve) {
  const head = (a < 0 ? '-' : '') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'x^{2}'
  const term = (n: number, unit = '') => n === 0 ? '' :
    (n > 0 ? ' + ' : ' - ') + (unit && Math.abs(n) === 1 ? '' : Math.abs(n)) + unit
  return head + term(b, 'x') + term(c)
}
