import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { readDeck } from './deck.ts'
import { analyze, check, firstMiss } from './quadratic.ts'
import { intersectionText, tracePoint } from './trace.ts'

const deck = readDeck(JSON.parse(readFileSync(new URL('../public/problems.json',import.meta.url),'utf8')))

test('a revealed root keeps its center, including at all three tangent vertices', () => {
  const tangent: string[] = []
  for (const p of deck) {
    const frame = analyze(p)
    for (const r of p.roots) {
      assert.equal(tracePoint(p,frame,r,false).marker,'point')
      assert.equal(tracePoint(p,frame,r,true).marker,'ring')
    }
    if (tracePoint(p,frame,frame.h,true).marker === 'ring') tangent.push(p.id)
  }
  assert.deepEqual(tangent, ['q-02','q-10','q-18'])
})

test('every tenth-step trace agrees with the factored polynomial, even outside the frame', () => {
  const offscreen = new Set<string>()
  for (const p of deck) {
    const frame = analyze(p)
    const [r,s=r] = p.roots
    for (let tick = 10*frame.left; tick <= 10*frame.right; tick++) {
      const x = tick/10
      // Compute hundredths with integers independently of the plotted polynomial.
      const exact = p.a * (tick-10*r) * (tick-10*s) / 100
      const {y,marker} = tracePoint(p,frame,x,true)
      assert.ok(Math.abs(y-exact) < 1e-10)
      const expected = exact > frame.top ? 'above' : exact < frame.bottom ? 'below' :
        exact === 0 ? 'ring' : 'point'
      assert.equal(marker, expected, p.id+' at x = '+x)
      if (marker === 'above' || marker === 'below') offscreen.add(p.id)
    }
  }
  assert.equal(offscreen.size,20)
})

test('a nearby rounded value is not a root and a point on a boundary stays visible', () => {
  const p = deck[1]
  const frame = analyze(p)
  assert.equal(tracePoint(p,frame,2.001,true).marker,'point')
  assert.deepEqual(tracePoint(p,frame,0,true), {y:4, marker:'point'})
  assert.deepEqual(tracePoint(p,frame,frame.left,true), {y:9, marker:'above'})
  const down = deck[17]
  assert.deepEqual(tracePoint(down,analyze(down),4,true), {y:-18, marker:'below'})
})

test('the graph distinguishes no roots, tangency and two crossings in both languages', () => {
  const texts = [0,1,2].map(count => intersectionText(count,false))
  assert.match(texts[0],/no real roots/)
  assert.match(texts[1],/double root/)
  assert.match(texts[2],/crosses.*twice/)
  const te = [0,1,2].map(count => intersectionText(count,true))
  assert.equal(new Set(te).size,3)
  for (const text of te) assert.match(text,/\p{Script=Telugu}/u)
})

test('a repeated non-root gets a substitution, a repeated root gets the multiplicity hint', () => {
  const p = deck[1]
  assert.equal(check(p.roots,'3,3'),'duplicate')
  assert.deepEqual(firstMiss(p,'3,3'), {x:3,y:1})
  assert.equal(firstMiss(p,'2,02'),null)
  assert.deepEqual(firstMiss(deck[0],'1, −3'), {x:-3,y:24})
  assert.deepEqual(firstMiss(deck[17],'0'), {x:0,y:-2})
  for (const invalid of ['1/0', '2+1', '12345', '1,2,3']) assert.equal(firstMiss(p,invalid),null)
  for (const item of deck) assert.equal(firstMiss(item,item.roots.join(',')),null)
})
