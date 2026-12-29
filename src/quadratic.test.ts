import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { analyze, check, polynomial, valueAt, type Problem } from './quadratic.ts'

const deck: Problem[] = JSON.parse(readFileSync(new URL('../public/problems.json', import.meta.url),'utf8'))
test('the browser agrees with every exact SymPy answer, including negative leading terms', () => {
  assert.equal(deck.length, 24)
  assert.equal(new Set(deck.map(p => p.id)).size, deck.length)
  for (const p of deck) {
    const {d, roots} = analyze(p)
    assert.equal(d, p.discriminant)
    assert.deepEqual(roots.map(n => n + 0), p.roots)
    assert.equal(check(p.roots, [...p.roots].reverse().join(', ')), 'correct')
  }
})
test('diagnoses omissions, repeated entries and sign errors separately', () => {
  assert.equal(check([1,3], '1'), 'missing')
  assert.equal(check([1,3], '4'), 'incorrect')
  assert.equal(check([2], '2, +2'), 'duplicate')
  assert.equal(check([-4,2], '  +2, −4 '), 'correct')
})
test('ambiguous or executable input is never evaluated', () => {
  for (const raw of ['',',','1.0','1,2,3','4/2','2e0','2,','2;alert(0)','2'.repeat(65)]) {
    assert.equal(check([2],raw), 'invalid')
  }
})
test('handles all three intersections and rejects linear inputs', () => {
  assert.equal(analyze({a:1,b:0,c:1}).roots.length, 0)
  assert.equal(analyze({a:-1,b:0,c:0}).roots.length, 1)
  assert.equal(analyze({a:-1,b:0,c:1}).roots.length, 2)
  assert.throws(() => analyze({a:0,b:1,c:2}), RangeError)
  assert.equal(polynomial({a:-1,b:1,c:0}), '-x^{2} + x')
})
test('all slider combinations keep the vertex and real roots inside the viewport', () => {
  for (const a of [-3,-2,-1,1,2,3]) for (let b=-16;b<=16;b++) for (let c=-30;c<=30;c++) {
    const q = {a,b,c}
    const {h,k,roots,left,right,bottom,top} = analyze(q)
    assert.ok(left < h && h < right && bottom < k && k < top)
    for (const x of roots) {
      assert.ok(left < x && x < right)
      assert.ok(Math.abs(valueAt(q,x)) < 1e-9)
    }
  }
})
