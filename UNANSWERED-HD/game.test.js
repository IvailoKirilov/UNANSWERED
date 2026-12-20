import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, solve, site, play, eject, ending } from './src/game.js'
const valid = {
  hello: {
    line: 'Радев',
  },
  roster: {
    date: '17.11',
  },
  test: {
    channel: 4,
    held: true,
  },
  spare: {
    block: 'B',
  },
  install: {
    fitted: true,
  },
  jobs: {
    one: 'Приключи',
    two: 'Приключи',
  },
  partner: {
    name: 'Иво',
  },
  reply: {
    channel: 6,
    held: true,
  },
  water: {
    sector: '06',
    issue: 'Вода',
  },
  sign: {
    which: 'wait',
  },
  overtime: {
    line: 'Радев',
  },
  backlog: {
    one: 'Отложи',
    two: 'Приключи',
  },
  jam: {
    roll: 2,
  },
  falseSign: {
    which: 'sign',
  },
  plate: {
    press: true,
  },
  drawing: {
    press: true,
  },
  august: {
    from: '○',
    to: '║',
    level: 7,
  },
  reconnect: {
    from: '○',
    to: '║',
    level: 7,
  },
  callback: {
    channel: 6,
    held: true,
  },
  boss: {
    line: 'Радев',
  },
  roll: {
    moved: true,
  },
  friend: {
    line: 'Павел',
  },
  emergency: {
    channel: 6,
    held: true,
  },
  internal: {
    sector: '06',
    issue: 'Дим',
    people: '1',
  },
  manual: {
    page: 'S-4',
    mode: 'Сервиз',
    notch: -4,
  },
  other: {
    from: '○',
    to: '║',
    level: 7,
  },
  memory: {
    line: 'Радев',
  },
  mute: {
    volume: 0,
  },
  report: {
    cross: '012',
  },
  timeline: {
    cards: '201',
    proof: 'off',
  },
  buffer: {
    code: '06-117',
    time: '23:55',
  },
  audio: {
    track: 'II',
    time: '23:58',
  },
  gain: {
    volume: 81,
  },
  cover: {
    overlay: true,
  },
  finalLink: {
    from: '○',
    to: '║',
    level: 7,
    light: 'III',
  },
  locate: {
    line: 'Радев',
    where: 'Долен вход',
    color: 'Синя',
  },
  route: {
    path: 'Река',
    color: 'Синя',
  },
  review: {
    sector: '06',
    issue: 'Медицинска помощ',
    people: '1',
  },
  decision: {
    choice: 'send',
  },
  confirm: {
    path: 'Река',
    color: 'Синя',
  },
  local: {
    mode: 'Сервиз',
    notch: -4,
  },
  remote: {
    choice: 'remote',
  },
}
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
      s.copies = true
      assert.match(ending(s), /Комисията/)
    })
  }
