import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, solve, site, play, eject, ending } from './src/game.js'
import { valid } from './tools/answers.js'
test('reject malformed evidence and keep the original charge and journal', () => {
  const s={...newGame(),step:'buffer',energy:60}
  const original=structuredClone(s)
  for (const [code,time] of [['06-a117','23:55'],['06-117','23:54'],['06-117','23h55']]) {
    assert.equal(typeof solve(s,site(s),{code,time}),'string')
    assert.deepEqual(s,original)
  }
  assert.ok(Array.isArray(solve(s,site(s),valid.buffer)))
  assert.equal(s.step,'audio')
})
for (const signed of [true, false])
  for (const send of [true, false]) {
    test('Цяла смяна • подпис ' + signed + ' • външна помощ ' + send, () => {
      const s = newGame(),
        costs = []
      for (let i = 0; i < 80 && s.step !== 'end'; i++) {
        const id = s.step,
          charge = s.energy
        const d = { ...valid[id] }
        if (d.channel) s.channel = d.channel
        if (id.startsWith('play')) s.inserted = Number(id.at(-1))
        if (id === 'sign') d.which = signed ? 'sign' : 'wait'
        if (id === 'decision') d.choice = send ? 'send' : 'cancel'
        if (id === 'roll') s.key = true
        if (id === 'drawing') {
          assert.ok(play(s, 1))
          eject(s)
          assert.equal(s.step, id)
        }
        if (id === 'timeline' || id === 'local' || id === 'plate' || id === 'manual') {
          assert.equal(typeof solve(s, site(s), {}), 'string')
          assert.equal(s.step, id)
          assert.equal(s.energy, charge)
        }
        const response = solve(s, site(s), d)
        if (id === 'leave') assert.deepEqual(response, [send ? 331 : 341])
        assert.ok(Array.isArray(response), id + ' ' + response)
        if (charge !== s.energy) costs.push(s.energy)
      }
      assert.equal(s.step, 'end')
      assert.equal(s.signed, signed)
      assert.deepEqual(costs, send ? [80, 60, 40, 15, 0] : [80, 60, 40, 0])
      assert.equal(s.ending, send ? 'Answered' : 'Unanswered')
      assert.deepEqual(s.done, [1, 2, 3])
      assert.ok(s.verified && s.listened && s.key && s.drawing)
      assert.equal(ending(s).includes('евакуиран жив'), send)
      assert.equal('Разписка • 06-117' in s.logs, !send)
      assert.equal(s.logs['18.11 • OP.04'].includes('Предадено'), send)
      s.copies = true
      assert.match(ending(s), /Комисията/)
    })
  }
