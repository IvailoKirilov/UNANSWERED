import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, currentDuty } from './src/game.js'
import { equipment } from './src/interface.js'

// Only the labels and cache used by the panel guide need a DOM here.
function panel(t) {
  const elements = {}
  globalThis.document = { getElementById: id => elements[id] ??= { dataset: {} } }
  t.after(() => { delete globalThis.document })
  return elements
}

test('the induction panel changes from the lamp drill to the safety test', t => {
  const ui = panel(t)
  const s = { ...newGame(), past: 1, trained: true, aligned: true }
  s.logs.Training = 'read'
  equipment('map', s)
  assert.match(ui.operation.textContent, /contact toggles/)
  s.proved = true
  equipment('map', s)
  assert.equal(ui.meter.textContent, 'TEST PASSED')
  assert.match(ui.operation.textContent, /Emergency bus/)
  equipment('bus', s)
  assert.match(ui.operation.textContent, /Leave the breakers down/)
})

test('the Route board does not suggest an override after isolation', t => {
  const ui = panel(t)
  const s = { ...newGame(), stage: 5, originals: true, isolated: true }
  equipment('map', s)
  assert.equal(ui.meter.textContent, 'PAIR ISOLATED')
  assert.match(ui.operation.textContent, /Patch bay/)
  assert.doesNotMatch(ui.operation.textContent, /override/i)
})

test('an open drawer changes the task even while inspecting unrelated equipment', t => {
  const ui = panel(t)
  const s = { ...newGame(), catch: true }
  Object.assign(s, {briefed:true,power:true,checkedIn:true})
  s.logs.Handover = 'read'
  assert.equal(currentDuty(s).id, 'drawer')
  equipment('radio', s)
  s.drawer = true
  equipment('radio', s)
  assert.match(ui.operation.textContent, /open drawer/)
})
