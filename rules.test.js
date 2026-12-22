import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start, places, tick, advance, walk} from './rules.js'

test('límites y coordenadas inválidas', () => {
  const s = start()
  assert.equal(walk(s, -9).target, 12)
  assert.equal(walk(s, 600).target, 420)
  assert.equal(walk(s, NaN), s)
})
test('la velocidad no depende de los cuadros por segundo', () => {
  const s = walk(start(), 400)
  assert.equal(tick(s, 1).x, 277)
  assert.deepEqual(tick(tick(s, .5), .5), tick(s, 1))
})
test('inspecciona sólo al llegar y conserva el mensaje', () => {
  for (const p of places) {
    const s = walk(start(), p.x, p)
    assert.equal(tick(s, .1).active, null)
    const arrived = tick(s, 10)
    assert.equal(arrived.x, p.x)
    assert.equal(tick(arrived, 1).active, p)
  }
})
test('cambiar de rumbo cancela la interacción', () => {
  const s = walk(start(), 68, places[0])
  assert.equal(s.facing, -1)
  assert.equal(tick(walk(s, 300), 5).active, null)
})
test('el ciclo de luz conserva la posición y limpia el diálogo', () => {
  let s = tick(walk(start(), 68, places[0]), 3)
  for (const phase of [1,2,0]) {
    s = advance(s)
    assert.deepEqual([s.phase,s.x,s.active], [phase,68,null])
  }
})
