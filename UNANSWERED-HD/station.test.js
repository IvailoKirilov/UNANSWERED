import test from 'node:test'
import assert from 'node:assert/strict'
import { clock, shiftDate, steps } from './src/game.js'
import { newGame, solve, site, litSite, play, eject, cueTime, tapeStamp, discover, reopen, setSelector, turns, instructions } from './src/game.js'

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

test('Tape 03 distinguishes the call, incident, stopped counter and morning report', () => {
  const s = { ...newGame(), step: 'play3' }
  play(s, 3)
  assert.match(tapeStamp(s), /14.11.88  04:16/)
  cueTime(s, 'emergency', 160)
  assert.match(tapeStamp(s), /▶ VHS 03  10.11.88  23:47/)
  cueTime(s, 'mute', 240)
  assert.match(tapeStamp(s), /■ VHS 03  10.11.88  23:55/)
  cueTime(s)
  s.step = 'report'
  assert.match(tapeStamp(s), /▶ VHS 03  11.11.88/)
})

test('HUD, date and terminal agree while solve has already advanced the tape', () => {
  const s = {...newGame(),past:3,step:'report',hour:7,minute:10}
  for (const [event,id,date,time] of [
    ['friend',159,'14.11.88','04:16'],
    ['friend',steps.friend[4].at(-1),'10.11.88','23:41'],
    ['emergency',168,'10.11.88','23:47'],
    ['internal',175,'10.11.88','23:49'],
    ['internal',180,'10.11.88','23:50'],
    ['manual',214,'10.11.88','23:52'],
    ['other',220,'10.11.88','23:54'],
    ['mute',240,'10.11.88','23:55'],
    ['mute',steps.mute[4][1],'10.11.88','23:58'],
    ['mute',244,'11.11.88','07:10'],
  ]) {
    cueTime(s,event,id)
    assert.equal(clock(s),time)
    assert.equal(shiftDate(s),date)
    assert.equal(tapeStamp(s),(time==='23:55'?'■':'▶')+' VHS 03  '+date+'  '+time)
  }
})

test('Stopping any tape restores temporary panel and evidence state', () => {
  for (const tape of [1,2,3]) {
    const s = {...newGame(),step:'decision',energy:40,done:[1,2,3],cabinet:true,shelfTime:.3}
    const original = structuredClone(s)
    assert.ok(play(s,tape))
    Object.assign(s,{channel:6,phase:7,checked:true,shelfTime:.85})
    s.logs.extra='Временен запис'
    eject(s)
    for (const key of Object.keys(original)) assert.deepEqual(s[key],original[key],key)
  }
})

test('Replay cannot replace the original evidence or spend the reserve', () => {
  const s = { ...newGame(), step:'decision', done:[1,2,3], energy:40 }
  for (const complete of [true,false]) {
    const original = structuredClone(s.logs)
    assert.ok(play(s,2))
    s.logs.extra = 'temporary'
    eject(s,complete)
    assert.deepEqual(s.logs,original)
    assert.deepEqual(s.done,[1,2,3])
    assert.equal(s.step,'decision')
    assert.equal(s.energy,40)
  }
})

test('Early receipt survives panel close and is collected only once', () => {
  const s = { ...newGame(), step:'callback', energy:60 }
  discover(s,'key')
  assert.equal(s.key,false)
  s.unlatched = true
  for (const item of ['roll','key','roll','key']) discover(s,item)
  assert.equal(s.step,'callback')
  s.step = 'roll'
  assert.ok(Array.isArray(solve(s,site(s),{})))
  assert.equal(s.bag.length,3)
  assert.equal(s.energy,60)
})

test('Reopening is reversible only before spending. The selector uses the service sheet', () => {
  const s = { ...newGame(), step:'remote', energy:40 }
  reopen(s)
  assert.equal(s.step,'decision')
  s.step = 'remote'
  s.energy = 0
  reopen(s)
  assert.equal(s.step,'remote')
  assert.ok(instructions.includes(String(turns)))
  setSelector(s,'Автомат',-turns)
  assert.equal(s.ready,false)
  setSelector(s,'Сервиз',-turns)
  assert.equal(s.ready,true)
})
