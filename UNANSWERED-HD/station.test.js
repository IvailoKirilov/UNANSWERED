import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, solve, site, litSite, play, eject } from './src/game.js'

test('06 records and S-4 service files are in different cabinets', () => {
  for (const step of ['folder', 'order', 'kit', 'plate', 'drawing', 'manual']) {
    const s = { ...newGame(), step }
    const records = ['folder', 'order'].includes(step)
    assert.equal(site(s), records ? 'records' : 'maintenance')
    assert.equal(typeof solve(s, records ? 'maintenance' : 'records', { press: true }), 'string')
    assert.equal(s.step, step)
    assert.deepEqual(s.bag, newGame().bag)
  }
})

test('the river approach lights only the verified route, with no energy charge', () => {
  const s = { ...newGame(), step: 'route', energy: 40, signal: true }
  assert.equal(typeof solve(s, 'map', { path: 'Мост', color: 'Синя' }), 'string')
  assert.deepEqual(s.path, [])
  assert.ok(Array.isArray(solve(s, 'map', { path: 'Река', color: 'Синя' })))
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].filter((i) => litSite(s, i)),
    [0, 3, 4, 5],
  )
  assert.equal(s.energy, 40)
  assert.equal(s.step, 'review')
})

test('completed VHS remains in the deck until ejected, with no replay charge', () => {
  const s = { ...newGame(), step: 'play2', inserted: 2, energy: 80 }
  assert.ok(play(s, 2))
  eject(s, true)
  assert.equal(s.inserted, 2)
  assert.equal(s.step, 'reconnect')
  assert.ok(play(s, 2))
  eject(s, true)
  assert.equal(s.step, 'reconnect')
  assert.deepEqual(s.done, [2])
  assert.equal(s.energy, 80)
})
