import init from '@echogarden/espeak-ng-emscripten'
import { Mp3Encoder } from '@breezystack/lamejs'
import { writeFileSync } from 'node:fs'
import { linesBG } from '../../src/lines.js'
const m = await init(),
  e = new m.eSpeakNGWorker(),
  all = {}
for (const [k, [actor, line]] of Object.entries(linesBG)) {
  const [voice, pitch, speed] = {
    Елена: ['f3', 55, 155],
    Виктор: ['m3', 39, 149],
    Павел: ['m2', 48, 140],
    Радев: ['m4', 34, 154],
    Шофьорът: ['m1', 42, 161],
    'Външен диспечер': ['f2', 48, 151],
  }[actor] || ['m5', 55, 162]
  e.set_voice('bg+' + voice, 'bg')
  e.set_pitch(pitch)
  e.set_rate(speed)
  const mp3 = new Mp3Encoder(1, 22050, 48),
    parts = []
  e.synthesize(line.split(' (')[0].replace('S-4', 'ес четири'), (a) => {
    if (a.length) parts.push(Buffer.from(mp3.encodeBuffer(a)))
  })
  parts.push(Buffer.from(mp3.flush()))
  all[k] = Buffer.concat(parts).toString('base64')
}
console.log(Object.keys(all).length, JSON.stringify(all).length)
if (process.argv.includes('--check')) {
  const { default: existing } = await import('../../src/voices.js')
  if (JSON.stringify(existing) !== JSON.stringify(all))
    throw Error('Voice bank differs')
  console.log('Voice bank matches')
} else {
  writeFileSync(
    new URL('../../src/voices.js', import.meta.url),
    'export default ' + JSON.stringify(all) + '\n',
  )
}
