import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, act, pulse, restoredPulse, currentDuty, edges, objective, solution } from './src/game.js'
test('Station 04 · three tapes, evidence and both decisions', () => {
  const s = newGame()
  function run(ids) {
    for (const id of ids.split(' ')) {
      assert.ok(act(s,id,{safe:true}), id)
      assert.ok(currentDuty(s).goal)
      assert.ok(solution(s))
    }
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
  run('paper test listen verify coat drawer vhs1 tv paper')
  listen(6)
  assert.ok(s.incoming)
  run('send')
  rack('102', 3, 3)
  run('test')
  assert.equal(s.past, 1)
  run('node2 link')
  assert.equal(s.proved, false)
  run('key node0 node5 link')
  assert.equal(s.proved, true)
  run('test locker fuse socket line3 line0 line4 test src2 out2 check')
  assert.equal(s.checked,false)
  run('src0 out1 src1 out0 check')
  assert.ok(s.checked)
  assert.equal(s.locked,false)
  listen(6)
  run('verify')
  assert.ok(s.locked)
  run('vhs2 tv paper')
  listen(6)
  run('send phone')
  ;[1, 2, 3].forEach(listen)
  run('node1 link join')
  assert.equal(s.past, 2)
  function edit(order) {
    for (const [i, n] of order.entries()) if (s.cuts[i] !== n) run('cut' + s.cuts[i] + ' cut' + n)
    run('join')
    assert.ok(s.joined)
  }
  edit([3, 0, 1, 2, 4, 5])
  run('node1 link toolbox')
  run('src0 out0 check')
  assert.equal(s.patch[0], -1)
  run('node1 node2 node3 node4 link')
  assert.ok(s.isolated)
  rack('021', 5, 5)
  listen(4)
  listen(2)
  enter(pulse)
  run('vhs3 tv')
  listen(4)
  rack('120', 2, 6)
  listen(4)
  run('verify phone')
  run('send')
  assert.equal(s.past,3)
  run('file verify cut1 cut2 cut3 join submit')
  assert.equal(s.stage,8)
  assert.equal(s.past,0)
  run('coat toolbox paper')
  listen(2)
  assert.equal(s.echo.length,0)
  ;[1,3,2].forEach(listen)
  edit([1,2,3,4,5,0])
  enter(restoredPulse)
  assert.match(objective(s),/evidence/)
  run('cut1 cut5 cut0 join')
  assert.equal(currentDuty(s).id,'terminal')
  run('verify')
  act(s,'hour',{delta:-1})
  act(s,'minute',{delta:-13})
  run('release key node0 node3 node4 node5 link')
  assert.equal(s.stage,10)
  run('line0 line0 line2 line4 test')
  rack('012',4,7)
  listen(6)
  assert.equal(s.armed,false)
  run('phone listen')
  assert.ok(s.armed)
  act(s,'send')
  assert.equal(s.forwarded,false)
  run('file')
  assert.notEqual(act(s,'door'),'ESCAPED')
  const compliance = structuredClone(s)
  act(compliance,'erase')
  assert.equal(compliance.ending,'Compliance')
  assert.equal(act(compliance,'door'),'ESCAPED')
  run('verify send')
  assert.ok(s.forwarded)
  assert.notEqual(act(s,'door'),'ESCAPED')
  run('send')
  assert.equal(s.ending,'Answered')
  assert.equal(act(s,'door'),'ESCAPED')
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

test('only one relay selection solves each board, independent of order', () => {
  for (const training of [true,false]) {
    const wins = []
    for (let mask = 0; mask < 64; mask++) {
      const s = newGame()
      Object.assign(s, {past:training ? 1 : 0, stage:training ? 1 : 5, originals:true, aligned:training})
      act(s,'key')
      for (let i=0; i<6; i++) if (mask & (1<<i)) act(s,'node'+i)
      act(s,'link')
      if (s.proved || s.isolated) wins.push(mask)
    }
    assert.deepEqual(wins, [training ? 33 : 30])
  }
})

test('training is required and hints cannot advance a shift', () => {
  const s = newGame()
  for (const id of ['paper','test','listen','verify','coat','drawer','vhs1','tv']) act(s,id,{safe:true})
  assert.equal(s.past,1)
  const before = structuredClone(s)
  objective(s,true)
  solution(s)
  assert.deepEqual(s,before)
  act(s,'tune',{delta:6})
  act(s,'listen')
  assert.equal(s.trained,false)
  assert.equal(edges.filter(pair => pair.includes(4)).length, 4)
  const live = newGame()
  act(live, 'coat')
  assert.notEqual(objective(live, true), solution(live))
})

test('redaction accepts only the three missing voices and proof requires one exact order', () => {
  for (const past of [3,0]) {
    const accepted = []
    for (let a=0;a<6;a++) for (let b=0;b<6;b++) for (let c=0;c<6;c++) {
      const s = newGame()
      Object.assign(s,{ past, stage: past ? 7 : 8, boss:true, loss:true, recovered:true })
      for (const n of [a,b,c]) act(s,'cut'+n)
      act(s,'join')
      if (s.excised || s.sealed) accepted.push([a,b,c].join(''))
    }
    assert.deepEqual(accepted, past ? ['123','132','213','231','312','321'] : ['150'])
  }
})

test('the restored master changes only the missing survey slots after reversal', () => {
  const flipped = [...pulse].reverse().flatMap((beat,i)=>beat===restoredPulse[i]?[]:[i+1])
  assert.deepEqual(flipped,[1,3,4])
})
