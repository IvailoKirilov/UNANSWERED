import test from 'node:test'
import assert from 'node:assert/strict'
import { act, newGame, order, pulse, route } from './src/game.js'

test('no shortcuts or hidden pickups through closed storage', () => {
  const s = newGame()
  for (const id of [
    'vhs1',
    'fuse',
    'tv',
    'test',
    'listen',
    'release',
    'key',
    'link',
    'send',
    'door',
  ]) {
    assert.notEqual(act(s, id, { safe: true }), 'ESCAPED')
  }
  assert.equal(s.stage, 0)
  assert.equal(s.fuse, false)
  assert.equal(s.key, false)
})

test('three tapes, retries, dispatch and clean restart', () => {
  const s = newGame()
  function use(id, safe = false) {
    return act(s, id, { safe })
  }
  function stage(n) {
    assert.equal(s.stage, n)
    if (n < 11) assert.notEqual(use('door'), 'ESCAPED')
  }
  use('drawer')
  use('vhs1')
  use('tv')
  use('test')
  stage(1)
  use('test', true)
  stage(1)
  act(s, 'tune', { delta: -1 })
  act(s, 'tune', { delta: -1 })
  use('listen')
  use('test', true)
  stage(2)
  use('locker')
  use('fuse')
  use('socket')
  use('line1')
  use('test', true)
  stage(2)
  assert.deepEqual(s.sequence, [])
  for (const i of order) use('line' + i)
  use('test', true)
  stage(3)
  use('vhs2')
  use('tv')
  use('link')
  stage(4)
  use('paper')
  use('node2')
  use('link')
  stage(4)
  use('node1')
  use('link')
  stage(5)
  use('listen')
  stage(5)
  for (let i = 0; i < 4; i++) use('tune')
  use('listen')
  stage(6)
  for (let i = 0; i < 4; i++) use('long')
  assert.equal(s.archive, false)
  for (const x of pulse) use(x === '.' ? 'short' : 'long')
  use('vhs3')
  use('tv')
  use('clock')
  stage(7)
  use('file')
  stage(7)
  for (let i = 0; i < 4; i++) use('tune')
  use('listen')
  use('file')
  use('clock')
  stage(8)
  use('release', true)
  stage(8)
  use('hour')
  use('hour')
  for (let i = 0; i < 7; i++) use('minute')
  use('release', true)
  stage(9)
  use('key')
  use('node0')
  use('node1')
  use('link')
  stage(9)
  for (const i of route) use('node' + i)
  use('link')
  stage(10)
  use('send', true)
  stage(10)
  for (let i = 0; i < 6; i++) use('tune')
  use('listen')
  use('send')
  stage(10)
  use('send', true)
  stage(11)
  assert.equal(use('door'), 'ESCAPED')
  const reset = newGame()
  assert.equal(reset.stage, 0)
  assert.equal(reset.armed, false)
  assert.deepEqual(Object.keys(reset.logs), ['Appointment'])
})
