import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { readDeck, loadDeck } from './deck.ts'
import type { Problem } from './quadratic.ts'

const deck: Problem[] = JSON.parse(readFileSync(new URL('../public/problems.json', import.meta.url),'utf8'))

test('accepts the complete SymPy export and either order of two factors', () => {
  assert.deepEqual(readDeck(deck), deck)
  const copy = structuredClone(deck)
  copy[0].factorization = '\\left(x - 1\\right) \\left(x - 3\\right) = 0'
  assert.equal(readDeck(copy)[0].id, 'q-01')
})

test('a partial or reordered deck cannot silently remap stored progress', () => {
  for (const data of [null, {}, [], [deck[0],deck[8],deck[16]], deck.slice(0,-1),
    [...deck, deck[0]], [...deck].reverse(), [null, ...deck.slice(1)]]) {
    assert.throws(() => readDeck(data), /Invalid quadratic lesson/)
  }
})

test('refuses invalid keys, coefficients and solution text before rendering', () => {
  for (const change of [
    {id:'q-02'}, {difficulty:'hard'}, {a:0}, {a:4}, {b:-4.1}, {c:'3'}, {c:NaN},
    {discriminant:-4}, {roots:null}, {roots:[]}, {roots:[1]}, {roots:[1,1]},
    {roots:[1,2]}, {roots:[1,'3']}, {roots:[1,3,3]}, {roots:[3,1]},
    {factorization:deck[0].factorization.replace('left','le ft')},
    {equation:deck[1].equation}, {factorization:deck[1].factorization},
    {equation:'x^{2} - 4 x + 3 = 0\\bad'}, {factorization:null},
  ]) {
    assert.throws(() => readDeck([{...deck[0], ...change}, ...deck.slice(1)]),
      /Invalid quadratic lesson/, JSON.stringify(change))
  }
})

test('wrong multiplicity and a sign flip fail on every kind of problem', () => {
  deck.forEach((p,i) => {
    const copy = structuredClone(deck)
    const [first] = p.roots
    copy[i].roots = p.roots.length === 1 ? [first,first] : [first]
    assert.throws(() => readDeck(copy), /Invalid quadratic lesson/)
    copy[i] = {...p, a:-p.a}
    assert.throws(() => readDeck(copy), /Invalid quadratic lesson/)
  })
})

test('a retry bypasses a bad cached response and validates the replacement', async t => {
  const {signal} = new AbortController()
  const path = '/mpc-learning-lab/problems.json'
  const responses = [
    Response.json(deck, {status:503}),
    Response.json(deck.slice(1)),
    Response.json(deck),
  ]
  const requests = t.mock.method(globalThis, 'fetch', async () => responses.shift())
  await assert.rejects(loadDeck(path,signal,false), /unavailable/)
  await assert.rejects(loadDeck(path,signal,true), /Invalid quadratic lesson/)
  assert.deepEqual(await loadDeck(path,signal,true), deck)
  assert.deepEqual(requests.mock.calls.map(call => call.arguments), [
    [path, {signal,cache:'default'}],
    [path, {signal,cache:'reload'}],
    [path, {signal,cache:'reload'}],
  ])
})
