import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { newGame, names, play, eject } from './src/game.js'
import { entrances, pieces, identify } from './src/interaction.js'
import { press, pull, shelfReady } from './src/shelf.js'

test('every object the ray can return has an element in #stage', () => {
  const html = readFileSync('index.html', 'utf8')
  for (const id of Object.keys({ ...names, ...entrances, ...pieces }))
    assert.equal(html.split('data-part="' + id + '"').length, 2, id)
  assert.equal(identify({ userData: {}, parent: { userData: { id: 'plate' }, parent: { userData: { id: 'maintenance' } } } }), 'plate')
})

test('the order matters: folder, held plate, then shelf', () => {
  const s = { ...newGame(), step: 'drawing' }
  assert.equal(typeof pull(s), 'string')
  assert.equal(press(s), false)
  s.folder = true
  assert.equal(press(s), true)
  s.plate = false
  assert.equal(typeof pull(s), 'string')
  assert.equal(s.drawing, undefined)
  press(s)
  assert.ok(Array.isArray(pull(s)))
  assert.ok(s.drawing && s.bag.includes('VHS 02'))
  assert.equal(s.step, 'play2')
})

test('an early find keeps the current task and is not asked for again after tape 01', () => {
  const s = { ...newGame(), folder: true }
  press(s)
  assert.ok(Array.isArray(pull(s)))
  assert.equal(s.step, 'hello')
  assert.equal(s.energy, 100)
  assert.equal(typeof pull(s), 'string')
  assert.equal(play(s, 2), false)
  s.step = 'play1'
  play(s, 1)
  assert.equal(shelfReady(s), false)
  s.step = 'plate'
  assert.ok(shelfReady(s) && press(s))
  assert.ok(Array.isArray(pull(s)))
  assert.equal(s.past, 0)
  assert.equal(s.step, 'play2')
  assert.equal(s.bag.filter((v) => v === 'VHS 02').length, 1)
})
