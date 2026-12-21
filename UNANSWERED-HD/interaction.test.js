import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from './src/game.js'
import { identify, interact } from './src/interaction.js'

test('the handset and its terminal remain separate even during a call', () => {
  const panel = { userData: { panel: 'terminal' } }
  const handset = { userData: { id: 'phone' }, parent: panel }
  assert.equal(identify({ userData: {}, parent: handset }), 'phone')
  assert.equal(identify({ userData: { id: 'verify' }, parent: panel }), 'terminal')
  assert.equal(identify({ userData: {} }), undefined)
})

test('paper opens the journal with the drawer in either position', () => {
  const state = newGame(),
    opened = [],
    sounds = []
  const game = { state, device: { open: (id) => opened.push(id) } }
  const click = (id) =>
    interact(identify({ userData: {}, parent: { userData: { id } } }), game, (sound) =>
      sounds.push(sound),
    )
  for (const before of [false, true]) {
    click('paper')
    assert.equal(state.bureau, before)
    click('drawer')
    assert.equal(state.bureau, !before)
    assert.equal(state.drawer, false)
  }
  assert.deepEqual(opened, ['paper', 'paper'])
  assert.deepEqual(sounds, ['paper', 'drawer', 'paper', 'drawer'])
})
