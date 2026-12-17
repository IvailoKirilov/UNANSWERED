import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, act, pulse } from './src/game.js'
test('Four tapes and rescue interlock', () => {
  const s = newGame()
  function run(ids) {
    for (const id of ids.split(' ')) act(s, id, { safe: true })
  }
  function listen(ch) {
    act(s, 'tune', { delta: ch - s.channel })
    act(s, 'listen')
  }
  function rack(w, f, p) {
    ;[...w].forEach((v, i) => run('src' + i + ' out' + v))
    run('check')
    act(s, 'freq', { delta: f - 1 })
    act(s, 'phase', { delta: p })
    run('lock')
    assert.ok(s.aligned)
  }
  function enter(seq) {
    for (const v of seq) run(v === '.' ? 'short' : 'long')
  }
  assert.notEqual(act(s, 'door'), 'ESCAPED')
  run('coat drawer vhs1 tv paper')
  listen(6)
  rack('102', 3, 3)
  run('test locker fuse socket line3 line0 line4 test vhs2 tv paper')
  ;[1, 2, 3].forEach(listen)
  run('node1 link join')
  assert.equal(s.past, 2)
  function edit(order) {
    for (const [i, n] of order.entries()) if (s.cuts[i] !== n) run('cut' + s.cuts[i] + ' cut' + n)
    run('join')
    assert.ok(s.joined)
  }
  edit([3, 0, 1, 2, 4, 5])
  run('node1 link')
  rack('021', 5, 5)
  listen(4)
  listen(2)
  enter(pulse)
  run('vhs3 tv')
  listen(4)
  rack('120', 2, 6)
  listen(4)
  listen(0)
  listen(4)
  run('file clock toolbox tv coat paper toolbox')
  ;[1, 3, 2].forEach(listen)
  enter([...pulse].reverse())
  assert.equal(s.past, 4)
  edit([1, 2, 3, 4, 5, 0])
  enter([...pulse].reverse())
  run(
    'hour hour minute minute release key node0 node3 node4 node5 link line0 line0 line2 line4 test',
  )
  rack('012', 4, 2)
  listen(6)
  run('file send')
  assert.equal(s.stage, 10)
  listen(6)
  run('send')
  assert.equal(act(s, 'door'), 'ESCAPED')
})
test('closed containers, safety and failed attempts', () => {
  const a = newGame(),
    b = newGame()
  for (const id of ['drawer', 'vhs1', 'fuse', 'test', 'clock', 'join', 'release', 'send'])
    act(a, id)
  assert.deepEqual(a, b)
  Object.assign(a, { stage: 2, fuse: true, test: true, sequence: [3, 0, 4] })
  act(a, 'test')
  assert.equal(a.stage, 2)
  act(a, 'line2')
  act(a, 'test', { safe: true })
  assert.deepEqual(a.sequence, [])
  Object.assign(a, { stage: 6 })
  for (let i = 0; i < 8; i++) act(a, 'short')
  assert.equal(a.knocks, '')
  assert.equal(a.archive, false)
})
test('only one cut order satisfies the three reports and the line map', () => {
  const s = newGame()
  Object.assign(s, { past: 2, stage: 4, stations: [1, 2, 3] })
  const valid = []
  function visit(row) {
    if (row.length === 6) {
      s.cuts = row
      s.joined = false
      act(s, 'join')
      if (s.joined) valid.push(row)
    } else for (let i = 0; i < 6; i++) if (!row.includes(i)) visit([...row, i])
  }
  visit([])
  assert.deepEqual(valid, [[3, 0, 1, 2, 4, 5]])
})
