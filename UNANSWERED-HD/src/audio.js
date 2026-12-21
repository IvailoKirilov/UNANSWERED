const samples = import.meta.glob('./recordings/sfx/*.mp3', {
  eager: true,
  query: '?inline',
  import: 'default',
})
const clips = {}
function recorded(id, side = 0, volume = 1, delay = 0) {
  if (!clips[id] || !ctx) return false
  const src = sample(clips[id])
  src.connect(gain(volume, pan(side, buses.effects)))
  src.start(ctx.currentTime + delay)
  return true
}
// Station 04 · all samples are generated locally on the first gesture.
let ctx,
  noise,
  master,
  rain,
  room,
  send,
  playback,
  hissLevel
const buses = {}
const random = (lo, hi) => lo + Math.random() * (hi - lo)
function gain(value, target) {
  const g = ctx.createGain()
  g.gain.value = value
  g.connect(target)
  return g
}
function filter(type, hz, q = 0.7) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = hz
  node.Q.value = q
  return node
}
function sample(buffer, loop = false) {
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.loop = loop
  return src
}
function pan(value, bus) {
  const pos = ctx.createStereoPanner()
  pos.pan.value = value
  pos.connect(bus)
  return pos
}
let phonePan = -0.47,
  phoneLevel = 1
let ambience
export function positionSound(x, z, yaw) {
  const dx = -3.1 - x,
    dz = -3.1 - z,
    d = Math.max(0.4, Math.hypot(dx, dz))
  phonePan = Math.max(-0.94, Math.min(0.94, (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d))
  phoneLevel = Math.min(1.25, 4.2 / d)
  if (!ambience) return
  ambience.gain.setTargetAtTime(x < -4 ? 0.12 : x > 4 ? 0.46 : 1, ctx.currentTime, 0.22)
}
function init() {
  ctx = new AudioContext()
  for (const [file, url] of Object.entries(samples)) {
    const id = file.split('/').pop().slice(0, -4)
    fetch(url)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((buffer) => {
        clips[id] = buffer
      })
      .catch(() => console.warn('Invalid SFX', file))
  }
  const limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -12
  limit.ratio.value = 6
  limit.connect(ctx.destination)
  master = gain(0, limit)
  duck = gain(1,master)
  for (const id of ['effects', 'weather', 'ui']) buses[id] = gain(0, duck)
  // VHS playback loses the top end and adds a narrow band of tape hiss.
  playback = filter('lowpass', 18000)
  buses.effects.disconnect()
  buses.effects.connect(playback).connect(duck)
  // Early reflections and a short, dark tail for the cramped equipment room.
  const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.54), ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch)
    for (let i = 0; i < data.length; i++) data[i] = random(-1, 1) * (1 - i / data.length) ** 5
    for (const t of [0.014, 0.026, 0.043]) data[Math.floor(ctx.sampleRate * t) + ch * 51] = 9
  }
  room = ctx.createConvolver()
  room.buffer = ir
  send = filter('lowpass', 3100)
  send.connect(room).connect(gain(0.22, buses.effects))
  noise = ctx.createBuffer(1, ctx.sampleRate * 9, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = random(-1, 1)
  hissLevel = gain(0, buses.weather)
  const tape = sample(noise, true)
  tape.connect(filter('bandpass', 3800)).connect(hissLevel)
  tape.start()
  ambience = gain(1, buses.weather)
  rain = gain(1, ambience)
  const fan = sample(noise, true)
  fan.connect(filter('bandpass', 153, 5)).connect(gain(0.18, pan(0.55, buses.weather)))
  fan.start()
  for (const side of [-0.76, 0.76]) {
    const drops = ctx.createBuffer(1, ctx.sampleRate * (side < 0 ? 13 : 17), ctx.sampleRate)
    const out = drops.getChannelData(0)
    // Each drop excites the metal awning at a slightly different pitch.
    for (let n = 0; n < 570; n++) {
      const start = Math.floor(random(0, out.length)),
        hz = random(630, 4300),
        a = random(0.01, 0.17) ** 2
      for (let j = 0; j < 1700; j++) {
        const t = j / ctx.sampleRate
        out[(start + j) % out.length] +=
          a * Math.exp(-t * 185) * (Math.sin(6.28 * hz * t) + random(-1, 1))
      }
    }
    const position = pan(side, rain)
    const roof = sample(drops, true)
    roof.connect(position)
    roof.start()
    const hiss = sample(noise, true)
    hiss.playbackRate.value = side < 0 ? 0.91 : 1
    hiss.connect(filter('lowpass', 1650)).connect(gain(0.11, position))
    const wind = filter('bandpass', 248, 1.8)
    hiss.connect(wind).connect(gain(0.21, position))
    hiss.start(0, random(0, 6))
    const gust = ctx.createOscillator()
    gust.frequency.value = side < 0 ? 0.053 : 0.081
    gust.connect(gain(122, wind.frequency))
    gust.start()
  }
  for (const hz of [49.9, 50.28, 100, 150.4]) {
    const o = ctx.createOscillator()
    o.frequency.value = hz
    o.connect(gain(0.88 / hz, buses.weather))
    o.start()
  }
}
export function audio() {
  if (!ctx) init()
  ctx.resume()
  for (const id in buses)
    buses[id].gain.setTargetAtTime(document.getElementById(id).value / 100, ctx.currentTime, 0.025)
  master.gain.setTargetAtTime(document.getElementById('sound').value / 100, ctx.currentTime, 0.025)
}
export function recording(era) {
  if (!ctx) return
  const t = ctx.currentTime
  playback.frequency.setTargetAtTime([18000, 4900, 3600, 2400][era] || 18000, t, 0.14)
  hissLevel.gain.setTargetAtTime(era ? 0.018 + era * 0.008 : 0, t, 0.17)
  rain.gain.setTargetAtTime(era ? 0.42 : 1, t, 0.18)
}
export function mute() {
  ctx?.suspend()
}
export function stillness() {
  if (!ctx) return
  soundCue('За миг настъпва тишина')
  const t = ctx.currentTime
  const level = duck.gain
  level.cancelScheduledValues(t)
  level.setTargetAtTime(.01,t,.025)
  level.setTargetAtTime(1,t+.55,.09)
}
// Negative frequencies select a filtered noise burst. Positive ones excite a resonant mode.
function hit(hz, duration, level, delay = 0, side = 0, end = hz, bus = 'effects', attack = 0.003) {
  if (!ctx) return
  const t = ctx.currentTime + delay
  const src = hz < 0 ? sample(noise) : ctx.createOscillator()
  const body = hz < 0 ? filter('bandpass', -hz, 1.1) : src
  if (hz < 0) src.connect(body)
  body.frequency.setValueAtTime(Math.abs(hz), t)
  body.frequency.exponentialRampToValueAtTime(Math.abs(end), t + duration)
  const pos = pan(side, buses[bus])
  if (bus === 'effects') pos.connect(send)
  const env = gain(0, pos)
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(level, t + attack)
  env.gain.exponentialRampToValueAtTime(0.00001, t + duration)
  body.connect(env)
  if (hz < 0) src.start(t, random(0, 5))
  else src.start(t)
  src.stop(t + duration + 0.01)
}
export function tone(f = 280, d = 0.11, delay = 0) {
  soundCue('Тон • '+f+' Hz', delay)
  if (!ctx) return
  const t = ctx.currentTime + delay,
    src = ctx.createOscillator(),
    env = gain(0, buses.effects)
  src.frequency.value = f
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(0.072, t + 0.009)
  env.gain.setTargetAtTime(0, t + d - 0.025, 0.01)
  src.connect(env)
  src.start(t)
  src.stop(t + d + 0.06)
}
export function staticFX() {
  soundCue('Шум по линията')
  hit(-2900, 0.49, 0.21, 0, -0.2, 740)
  hit(-1700, 0.29, 0.12, 0.1, 0.25, 410)
}
export function contact(side, delay = 0, level = 0.075, footstep = true) {
  if (footstep) soundCue(delay ? 'Още стъпки зад теб' : 'Стъпки', delay)
  if (recorded('step', side, level * 8, delay)) return
  const f = random(93, 126)
  hit(f, 0.41, level * 1.65, delay, side, f * 0.52, 'effects', 0.009)
  hit(-310, 0.24, level * 3, delay, side, 130)
  hit(-random(940, 1850), 0.19, level * 1.38, delay + 0.046, side, 570)
  hit(-3800, 0.12, level * 0.46, delay + 0.083, side, 1200)
}
export function menuSound(kind = 'tick') {
  if (kind === 'page') soundCue('Прелистване')
  if (!ctx || ctx.state === 'suspended') return
  const page = kind === 'page',
    heavy = kind !== 'tick'
  hit(-random(1900, 3000), 0.055, heavy ? 0.105 : 0.055, 0, 0, 1200, 'ui')
  hit(heavy ? 181 : 490, heavy ? 0.24 : 0.08, heavy ? 0.085 : 0.026, 0, 0, heavy ? 104 : 385, 'ui')
  if (page) {
    hit(-1100, 0.29, 0.16, 0, -0.25, 4900, 'ui', 0.036)
    hit(-3400, 0.22, 0.11, 0.06, 0.26, 720, 'ui', 0.041)
  } else if (heavy) hit(-800, 0.09, 0.16, 0.052, 0, 330, 'ui')
}
export function spool(reverse) {
  machine('vhs1')
  for (const f of [1, 1.013, 2.04])
    hit((reverse ? 57 : 342) * f, 1.86, 0.035 / f, 0, 0, (reverse ? 420 : 55) * f, 'effects', 0.66)
  hit(-3200, 2, 0.19, 0.09, 0, 650, 'effects', 0.32)
  hit(-490, 0.14, 0.4, 1.58)
}
export function bell() {
  soundCue('Телефонът звъни')
  if (recorded('bell', phonePan, phoneLevel)) return
  for (const d of [0, 0.38])
    for (let i = 0; i < 5; i++) {
      const f = i % 2 ? 980 : 808
      const t = d + i * 0.055
      hit(f, 0.34, 0.043 * phoneLevel, t, phonePan)
      hit(f * 1.52, 0.23, 0.023 * phoneLevel, t, phonePan)
      hit(-3500, 0.056, 0.09 * phoneLevel, t, phonePan)
    }
}
export function distant(late) {
  soundCue('Далечен тътен')
  const f = late ? 73 : 146.83
  for (const ratio of [1, 1.009, 1.5, late ? 2.12 : 2.38]) {
    hit(
      f * ratio,
      3.8,
      0.028 / ratio,
      random(0.01, 0.4),
      random(-0.8, 0.8),
      f * ratio * 0.976,
      'weather',
      0.54,
    )
  }
  hit(-105, 3.7, 0.54, 0.08, 0.52, 59, 'weather', 0.42)
}
export function machine(id) {
  const names = {door:'Врата',drawer:'Чекмедже',phone:'Слушалка',vhs1:'Видеокасета',paper:'Хартия',tune:'Настройка',minute:'Селектор',submit:'Прието',send:'Предаване'}
  soundCue(names[id] || 'Щракване')
  if (recorded(id)) return
  const f = random(0.93, 1.07)
  if (['paper', 'directory', 'coat'].includes(id)) return menuSound('page')
  if (['freq', 'phase', 'hour', 'minute', 'tune'].includes(id)) {
    hit(-3100, 0.043, 0.125)
    hit(525 * f, 0.063, 0.042, 0.006, 0, 292)
    if (id === 'tune') hit(-1100, 0.14, 0.17, 0, 0, 3500)
    return
  }
  if (id === 'focus') return hit(-480, 0.28, 0.16, 0, 0, 930, 'effects', 0.046)
  if (id === 'short' || id === 'long') tone(730, id === 'long' ? 0.5 : 0.13)
  if (id === 'listen' || id === 'file' || id === 'send') staticFX()
  if (/^(drawer|locker|door|toolbox)/.test(id)) {
    hit(-230, 0.56, 0.58, 0.01, -0.15, 600, 'effects', 0.072)
    hit(248 * f, 0.37, 0.033, 0.08, 0.15, 174, 'effects', 0.034)
    contact(0.15, 0.31, 0.095, false)
  }
  if (/^(line|release|test|phone|vhs|join|cut|submit|erase)/.test(id)) {
    hit(-880, 0.18, 0.35, 0.048)
    hit(136 * f, 0.27, 0.11, 0.064, 0, 68)
    hit(-2510, 0.11, 0.14, 0.12)
  }
  if (/^(src|out|fuse)/.test(id)) hit(1250 * f, 0.14, 0.032, 0.03, 0, 980)
  hit(-1700 * f, 0.08, 0.19)
  hit(323 * f, 0.103, 0.071, 0, 0, 174)
  hit(-2060 * f, 0.065, 0.09, 0.041)
}

// One media source for the lifetime of the page, including tape replay.
let voice, duck
export function voiceMix(track,actor,past,archive) {
  if (!ctx) return
  if (!voice) {
    const source = ctx.createMediaElementSource(track)
    const band = filter('bandpass',1350,.72)
    const drive = ctx.createWaveShaper()
    drive.curve = Float32Array.from({length:257},(_,i)=>Math.tanh((i-128)/100))
    const delay = ctx.createDelay(.05)
    const flutter = ctx.createOscillator()
    flutter.frequency.value = 3.2
    const depth = gain(0,delay.delayTime)
    flutter.connect(depth)
    flutter.start()
    delay.delayTime.value = .012
    const clean = gain(1,delay)
    const line = gain(0,delay)
    source.connect(clean)
    source.connect(band).connect(drive).connect(line)
    delay.connect(master)
    const wet = gain(0,room)
    delay.connect(wet)
    voice = {band,depth,clean,line,wet}
  }
  const remote = !['Виктор','Шофьорът'].includes(actor)
  voice.band.frequency.value = ['Павел','Елена','Радио'].includes(actor) ? 1650 : 1150
  voice.depth.gain.value = past ? .00027 : 0
  voice.wet.gain.value = archive ? .16 : .035
  voice.clean.gain.value = remote ? .18 : .92
  voice.line.gain.value = remote ? .94 : .08
  duck.gain.cancelScheduledValues(ctx.currentTime)
  duck.gain.setTargetAtTime(.42,ctx.currentTime,.06)
}
export function releaseVoice() {
  if (duck) duck.gain.setTargetAtTime(1,ctx.currentTime,.18)
}
// Keep simultaneous sounds legible, including when a modal hides the HUD.
const cues = new Map()
export function soundCue(text, delay = 0) {
  const parent = document.querySelector('dialog[open]') || document.getElementById('hud')
  if (delay) {
    setTimeout(() => {
      if (parent.matches('dialog[open], #hud:not([hidden])')) soundCue(text)
    }, delay * 1000)
    return
  }
  let cue = parent.querySelector('.effectCue, #soundCue')
  if (!cue) {
    cue = document.createElement('span')
    cue.className = 'effectCue'
    parent.append(cue)
  }
  const active = cues.get(cue) || new Map()
  cues.set(cue, active)
  const draw = () => {
    cue.textContent = [...active.keys()].slice(-3).map(name => '['+name+']').join(' ')
  }
  clearTimeout(active.get(text))
  active.set(text,setTimeout(() => { active.delete(text); draw() },1450))
  draw()
}

// These sounds belong to a line, so skipping a speech cannot start a later scene's effects.
export function sceneSound(event,id) {
  if (event === 'intro' && id === 8) soundCue('Дъжд • чистачки')
  if (event === 'test' && typeof id === 'string') staticFX()
  if (event === 'friend' && id === '[Дълга пауза.]') stillness()
  if (event === 'play1') {
    bell()
    for (const side of [-.8,.65])
      for (const delay of [.12,.34,.56]) hit(side<0?680:1210,.22,.034,delay,side)
  }
  if (typeof id !== 'string') return
  if (id.includes('Телефонът звъни') && event !== 'intro') bell()
  if (id.includes('сандък')) {
    soundCue('Стържене на сандък')
    hit(-510,.84,.19,0,-.34,130,'effects',.09)
    hit(-180,.32,.28,.66,-.16,84)
  }
  if (event === 'folder' || event === 'silence' || event === 'reconnect') {
    soundCue('Принтер')
    for (let i=0;i<8;i++) hit(-940,.065,.09,i*.072,.5,410)
  }
  if (event === 'august') tone(440,.6)
  if (event === 'friend' && id.includes('набира')) {
    tone(425,.24)
    tone(425,.24,.42)
  }
  if (event === 'gain') {
    soundCue('Стоп • вентилатор')
    hit(-970,.11,.14,0,0,220)
    hit(-153,3,.18,.1,.55,153)
  }
  if (event === 'local' || event === 'handle') {
    soundCue('Реле')
    hit(-470,.19,.28,0,0,110)
  }
}
export function latch() {
  soundCue('Щрак… щрак')
  hit(440,.13,.16,0,0,105)
  hit(265,.21,.23,.54,0,82)
}
