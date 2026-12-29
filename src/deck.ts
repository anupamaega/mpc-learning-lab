import { polynomial, type Problem } from './quadratic.ts'

export const levels = ['easy', 'medium', 'hard']
export const limits = {a: 3, b: 16, c: 30}
const perLevel = 8

// Match the integer factors emitted by engine.generate, in either order.
// Only compare strings. A fetched formula is never evaluated as code.
function matchesFactors(a: number, roots: number[], factorization: string) {
  const scale = (a < 0 ? '-' : '') + (Math.abs(a) === 1 ? '' : Math.abs(a))
  const factor = (r: number) => r === 0 ? 'x' :
    '\\left(x' + (r < 0 ? '+' : '-') + Math.abs(r) + '\\right)'
  const [first, second] = roots.map(factor)
  const products = second === undefined ? [first + '^{2}'] : [first + second, second + first]
  // Whitespace inside a TeX command changes its meaning.
  if (factorization.replaceAll('\\left', '').replaceAll('\\right', '').includes('\\')) return false
  const actual = factorization.replaceAll(' ', '')
  return products.some(product => actual === scale + product + '=0')
}

function bounded(n: unknown, max: number): n is number {
  return typeof n === 'number' && Number.isInteger(n) && Math.abs(n) <= max
}

function validProblem(value: unknown, index: number): value is Problem {
  if (!value || typeof value !== 'object') return false
  const p = value as Partial<Problem>
  if (p.id !== 'q-' + String(index + 1).padStart(2, '0') ||
      p.difficulty !== levels[Math.floor(index / perLevel)]) return false
  const {a,b,c,roots,equation,factorization} = p
  if (!bounded(a,limits.a) || !a || !bounded(b,limits.b) || !bounded(c,limits.c)) return false
  if (!Array.isArray(roots) || (roots.length !== 1 && roots.length !== 2) ||
      !roots.every(r => bounded(r,9999))) return false

  // Expanding a(x-r)(x-s) checks both roots without a floating-point
  // square root. A single listed root must account for both factors.
  const [r, s = r] = roots
  if ((roots.length === 2 && r >= s) || -a*(r+s) !== b || a*r*s !== c ||
      p.discriminant !== b*b - 4*a*c) return false

  if (typeof equation !== 'string' || typeof factorization !== 'string' ||
      equation.length > 100 || factorization.length > 100) return false
  return equation.replaceAll(' ', '') === polynomial({a,b,c}).replaceAll(' ', '') + '=0' &&
    matchesFactors(a, roots, factorization)
}

/** Validate the entire fixed lesson before any exercise can award progress. */
export function readDeck(data: unknown): Problem[] {
  if (!Array.isArray(data) || data.length !== levels.length * perLevel ||
      !data.every(validProblem)) throw new Error('Invalid quadratic lesson')
  return data
}

export async function loadDeck(url: string, signal: AbortSignal, retry: boolean) {
  const response = await fetch(url, {signal, cache: retry ? 'reload' : 'default'})
  if (!response.ok) throw new Error('Lesson unavailable')
  return readDeck(await response.json())
}
