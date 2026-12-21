import assert from 'node:assert/strict'
import { instructions, newGame, setSelector, site, solve, steps, turns } from '../src/game.js'

// Two independent attempts, each just after the external call.
for (const text of [instructions, steps.manual[3], steps.local[3]]) {
  assert.ok(text.includes(turns + ' деления'))
  console.log(text)
}
for (const notch of [-4, -3, -turns].filter((n, i, a) => a.indexOf(n) === i)) {
  const state = { ...newGame(), step: 'local', energy: 15 }
  const mode = 'Сервиз'
  setSelector(state, mode, notch)
  const ready = state.ready
  const result = solve(state, site(state), { mode, notch })
  assert.equal(ready, notch === -turns)
  assert.equal(Array.isArray(result), ready)
  assert.equal(state.energy, ready ? 0 : 15)
  console.log(notch, ready ? 'Готово' : result, 'Резерв', state.energy)
}
