import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, solve, site, steps, names, play, connected } from './src/game.js'
import { linesBG } from './src/lines.js'
import voices from './src/voices.js'
test('Вратата, заявката и касетите не прескачат началото', () => {
  const s = newGame()
  for (const p of ['door', 'module', 'tv'])
    assert.equal(typeof solve(s, p, { choice: 'remote' }), 'string')
  assert.equal(play(s, 3), false)
  assert.deepEqual(s, newGame())
})
test('Подсказки, места и реплики', () => {
  for (const [id, [p, goal, first, second, script = []]] of Object.entries(steps)) {
    if (id === 'end') continue
    assert.ok(names[p] && goal && first && second, id)
    for (const n of script) if (typeof n === 'number') assert.ok(linesBG[n] && voices[n], n)
  }
})
test('Единствено вярно свързване', () => {
  let count = 0
  for (const from of ['○', '△', '□'])
    for (const to of ['◉', '║', '∿'])
      for (let level = 0; level <= 10; level++) if (connected({ from, to, level })) count++
  assert.equal(count, 1)
})
test('Ранен ключ и отказ без разход', () => {
  const s = newGame()
  Object.assign(s, {
    key: true,
    step: 'decision',
    energy: 40,
    signal: true,
    verified: true,
    listened: true,
    cover: true,
  })
  assert.ok(Array.isArray(solve(s, site(s), { choice: 'cancel' })))
  assert.equal(s.energy, 40)
  assert.equal(s.step, 'remote')
  assert.equal(s.key, true)
})
