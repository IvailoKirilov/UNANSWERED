import { inspector } from './inspect.js'
import { debugStation } from './debug.js'
import { monitor, deskCamera } from './monitor.js'
import { director, thresholdTime } from './cinema.js'
import { entrances, identify, pieces } from './interaction.js'
import { bindStage, traceStage } from './stage.js'
import { bindShelf } from './shelf.js'
import { resolveBody, resolveLocker } from './motion.js'
import { equipment } from './equipment.js'
import { optics } from './optics.js'
import { captureRoom, loadStation } from './hd.js'
import * as T from 'three'
import { room } from './room.js'
import { clock, newGame, steps, names, cueTime, ringing, tapeStamp, shiftDate, intro, ending } from './game.js'
import { linesBG } from './lines.js'
import voices from './voices.js'
import { positionSound, voiceMix, releaseVoice } from './audio.js'
import { bind } from './input.js'
import { machine, bell, distant, recording, tone, staticFX, contact, spool, sceneSound } from './audio.js'

const $ = (id) => document.getElementById(id)
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(64, 1, 0.025, 40)
const renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: false })
// Draw close opaque equipment before the walls and the forest behind it.
renderer.setOpaqueSort(
  (a, b) =>
    a.groupOrder - b.groupOrder ||
    a.renderOrder - b.renderOrder ||
    a.z - b.z ||
    a.material.id - b.material.id ||
    a.id - b.id,
)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
scene.background = new T.Color(0x051010)
scene.fog = new T.FogExp2(0x061516, 0.047)
const startButton = $('start')
await loadStation(
  renderer,
  scene,
  (percent) => (startButton.textContent = 'Зареждане  ' + percent + '%'),
).catch((error) => {
  startButton.textContent = 'Грешка • презареди'
  throw error
})
const state = newGame(),
  world = room(scene, state)
const debug = new URLSearchParams(location.search).get('debug') === '1' ? debugStation(scene,camera,world) : null
const updateMonitor = monitor(renderer, scene, camera, world)
const recorder = deskCamera(scene)
const film = director(scene, camera, world, state)
const recordings = import.meta.glob('./recordings/voice/*.mp3', {
  eager: true,
  query: '?inline',
  import: 'default',
})
// Reject rays outside the local bounds before testing detailed meshes triangle by triangle.
scene.traverse((object) => {
  if (object.isMesh && !object.geometry.boundingBox) object.geometry.computeBoundingBox()
})
const ray = new T.Raycaster(),
  mouse = new T.Vector2(),
  keys = new Set()
const player = new T.Vector3(0.2, 1.59, 0.88)
const modelIds = new Map(Object.entries(world.models).map(([id,model])=>[model,id]))
let aimedModel
const roomName = () => player.x < -4 ? 'Архив' : player.x > 4 ? 'Сервизно' : 'Операторска'

let yaw = 0,
  pitch = -0.12,
  elapsed = 0,
  ringAt = 0,
  stride = 0,
  step = 0,
  started = false,
  transition,
  notice = 0
const velocity = new T.Vector3(),
  edge = new T.Vector2()
const track = new Audio()
let queue = [],
  after,
  playing = false,
  liveTime = 0,
  eventName,
  cueIndex = 0,
  lineTime = 0,
  autoTime = 0,
  crossing = false
function resetInput() {
  edge.setScalar(0)
  velocity.setScalar(0)
  state.plate = false
}
const game = {
  state,
  position: () => ({ room: roomName(), yaw, doors: world.gates.doors }),
  inspect: inspector(world.models,renderer),
  keys,
  resetInput,
  running: false,
  busy: false,
  lastInput: 0,
  resize,
  look,
  press,
  sequence,
  aimedModel: () => aimedModel,
  goal: (hint) => steps[state.step][hint ? 2 : 1],
  say,
  edge: (x, y) => edge.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
  cursor: () => mouse.set(0, 0),
  pauseVoice: () => track.pause(),
  onStart() {
    if (!started) {
      started = true
      talk(
        intro,
        () => {
          say('WASD • движение     E • действие     I • дневник и план')
        },
        'intro',
      )
    } else if (playing) {
      track.volume = $('voice').value / 100
      track.play().catch(() => {})
    }
  },
}
game.device = equipment(game)
// Рафтът е по-навътре в дървото, затова решава преди общия обработчик на стаята.
bindShelf(document.querySelector('[data-part="maintenance"]'), game, machine)
game.stage = bindStage(game, { aim: target, gate: toggleGate, machine })
if (debug) traceStage($('stage'))
// Soft bounce in a close inspection keeps dark enamel legible without lighting the entire wall.
const bounce = new T.PointLight(0xffe6c6, 0, 2.55, 1.6)
scene.add(bounce)
const lens = optics(renderer, scene, camera)
const pause = bind(game)
function resize() {
  camera.fov = camera.userData.baseFov = Number($('fov').value)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.5, 2560 / innerWidth, 1440 / innerHeight) *
      Number($('quality').value),
  )
  renderer.setSize(innerWidth, innerHeight, false)
  lens.resize(Number($('quality').value))
}
resize()
const grain = document.createElement('canvas')
grain.width = grain.height = 230
const ctx = grain.getContext('2d')
for (let i = 0; i < 53000; i++) {
  ctx.fillStyle = 'hsl(165 8% ' + Math.random() * 100 + '%)'
  ctx.fillRect(i % 230, Math.floor(i / 230), 1, 1)
}
document.documentElement.style.setProperty('--grain', 'url(' + grain.toDataURL() + ')')
$('snow').style.backgroundImage = 'url(' + grain.toDataURL() + ')'

function say(message) {
  $('notice').textContent = message
  notice = elapsed + 4
}
function talk(lines, done, event) {
  eventName = event
  cueIndex = 0
  game.busy = true
  resetInput()
  keys.clear()
  queue = [...lines]
  after = done
  if (event === 'leave') {
    crossing = true
    lineTime = 0
    film.cue(event, queue[0], 0)
    return
  }
  advance()
}
function advance() {
  if (crossing) return
  track.pause()
  releaseVoice()
  $('advance').style.setProperty('--read', '0%')
  playing = false
  if (!queue.length) {
    cueTime(state)
    film.stop()
    eventName = null
    camera.position.copy(player)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    $('speech').hidden = true
    $('hud').classList.remove('speaking')
    game.busy = false
    const cb = after
    after = null
    cb?.()
    return
  }
  const id = queue.shift(),
    [actor, text] = linesBG[id] || ['СЕВЕР   /   04', id]
  $('speech').hidden = false
  $('hud').classList.add('speaking')
  cueTime(state,eventName,id)
  if (eventName !== 'leave') film.cue(eventName, id, cueIndex++)
  lineTime = 0
  autoTime = Math.max(3, text.length / 14 + 0.9)
  sceneSound(eventName,id)
  if (eventName === 'intro' && id === 9) staticFX()
  if (id === 125 || id === 129 || id === 240 || id === 341) staticFX()
  if (id === 150 || id === 159 || id === 291) distant(true)
  if (id === 109) [330, 392, 494].forEach((f, i) => tone(f, 0.18, i * 0.23))
  $('speaker').textContent = actor
  $('lineText').textContent = text
  if (text === '10.11 • Повикване от Елена') {
    const name = document.createElement('span')
    name.textContent = 'Елена'
    name.className = 'vanish'
    $('lineText').replaceChildren('10.11 • Повикване от ',name)
  }
  $('advance').textContent = eventName === 'leave'
    ? 'Станция 04   /   Край на връзката'
    : 'E / Клик   Напред      F   Пропусни сцената'
  const take = recordings['./recordings/voice/' + id + '.mp3']
  if ((take || voices[id]) && +$('voice').value && +$('sound').value) {
    track.src = take || 'data:audio/mpeg;base64,' + voices[id]
    track.volume = $('voice').value / 100
    voiceMix(track,actor,state.past,player.x < -4)
    playing = true
    const current = track.src
    track.play().catch((error) => {
      if (current === track.src && error.name !== 'AbortError') playing = false
    })
  }
}
track.addEventListener('timeupdate', () => {
  if (playing && track.duration)
    $('advance').style.setProperty('--read', (track.currentTime / track.duration) * 100 + '%')
})
track.addEventListener('ended', () => {
  if (playing && game.running && track.ended) advance()
})
function sequence(lines, before, old) {
  const finish = () =>
    talk(
      lines,
      () => {
        if (state.step === 'end') complete()
        if (old === 'test' || old === 'overtime') bell()
        if (old === 'gain') staticFX()
      },
      old,
    )
  if (before !== state.past) {
    game.busy = true
    spool(!!state.past)
    transition = { time: 0, finish, from: camera.position.clone(), q: camera.quaternion.clone() }
  } else {
    if (old === 'loop') {
      player.set(-1.65, 1.59, -1.15)
      yaw = 0.67
      pitch = -0.12
      camera.position.copy(player)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      $('world').animate([{ opacity: 0 }, { opacity: 1 }], 800)
      staticFX()
    }
    if (old === 'friend' || old === 'mute' || old === 'gain')
      $('world').animate([{ opacity: 0 }, { opacity: 0.2 }, { opacity: 1 }], 950)
    finish()
  }
}
function transport(dt) {
  const tr = transition
  tr.time += dt
  const f = Math.min(1, tr.time / 1.94)
  const point = world.tv.localToWorld(new T.Vector3(-0.14, 0.774, 0.68))
  const q = world.tv.getWorldQuaternion(new T.Quaternion())
  // A stopped tape cuts to static in place. Never fly through the partition.
  const fraction = state.past ? T.MathUtils.smoothstep(f, 0, 0.65) : 0
  camera.position.lerpVectors(tr.from, point, fraction)
  camera.quaternion.slerpQuaternions(tr.q, q, fraction)
  if (state.past && f>.48) {
    // Match the CRT cut at peak static, then descend into the operator's eyes.
    const desk = state.past !== 2
    const end = desk ? new T.Vector3(-1.53,1.59,-.84) : new T.Vector3(7.08,1.59,1.68)
    const from = desk ? recorder.position : new T.Vector3(6,2.23,.94)
    const blend = T.MathUtils.smoothstep(f,.48,1)
    camera.position.lerpVectors(from,end,blend)
    if (desk) camera.quaternion.copy(recorder.quaternion)
    else camera.lookAt(9.3,1.4,1.92)
    const eyes = new T.Euler(desk ? -.19 : -.08,desk ? .35 : -Math.PI/2,0,'YXZ')
    camera.quaternion.slerp(new T.Quaternion().setFromEuler(eyes),blend)
  }
  $('snow').style.opacity = Math.sin(Math.PI * f) ** 4 * 0.9
  if (f >= 1) {
    if (state.past === 2 || beforeModule()) {
      player.set(7.08, 1.59, 1.68)
      yaw = -Math.PI / 2
      pitch = -0.08
    } else if (state.past) {
      player.set(-1.53, 1.59, -0.84)
      yaw = 0.35
      pitch = -0.19
    } else {
      player.set(-6.02, 1.59, 0.05)
      yaw = Math.PI / 2
      pitch = -0.075
    }
    camera.position.copy(player)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    document.body.classList.toggle('past', !!state.past)
    recording(state.past)
    transition = null
    tr.finish()
  }
}
function beforeModule() {
  return state.step === 'reconnect'
}
function complete() {
  pause()
  $('start').hidden = $('configure').hidden = $('controls').hidden = true
  $('restart').hidden = false
  $('restart').classList.add('active')
  $('restart').textContent = 'Нова смяна'
  $('menu').classList.add('complete')
  $('slug').textContent = 'Излязохте от станция № 4   /   18.11.1988'
  $('menu').querySelector('h1').textContent = 'UNANSWERED'
  $('slug').textContent += '   /   '+state.ending.toUpperCase()
  $('intro').textContent = ending(state)
  if (state.ending === 'Unanswered') {
    const receipt = document.createElement('span')
    receipt.className = 'receipt'
    receipt.textContent = '06-117   /   ' + state.logs['Разписка • 06-117']
    $('intro').prepend(receipt)
  }
  $('timecode').textContent = 'UNANSWERED'
  $('serviceStatus').textContent = 'Край на смяната'
}
// Вземаме първата видима повърхност, включително неактивни стени и стъкло.
function target() {
  ray.far = 2.95
  camera.updateMatrixWorld()
  ray.setFromCamera(mouse, camera)
  const hit = ray.intersectObjects(scene.children, true).find((h) => {
    for (let p = h.object; p; p = p.parent) if (!p.visible) return false
    return true
  })
  aimedModel = null
  if (!hit) return
  // Several physical handsets share the same puzzle. Inspect the one under the cursor.
  for (let p = hit.object; p && !aimedModel; p = p.parent) aimedModel = modelIds.get(p)
  return identify(hit.object)
}
function press() {
  if (transition || eventName === 'leave') return
  if (game.busy) return advance()
  game.stage.use()
}
function toggleGate(id) {
  if (world.gates.toggle(id, player)) return machine('door')
  tone(135)
  say('Отстъпи от прага.')
}
function look(dx, dy) {
  yaw -= dx * game.speed
  pitch = T.MathUtils.clamp(pitch - dy * game.speed, -1.44, 1.44)
}
function walk(dt) {
  const axis = (a, b) => +keys.has(a) - +keys.has(b)
  const turn = (v) => (game.free ? Math.sign(v) * Math.max(0, Math.abs(v) - 0.68) * 3.2 : 0)
  look(
    (turn(edge.x) + axis('ArrowRight', 'ArrowLeft')) * dt * 860,
    (turn(edge.y) + axis('ArrowDown', 'ArrowUp')) * dt * 655,
  )
  const wish = new T.Vector3(axis('KeyD', 'KeyA'), 0, axis('KeyS', 'KeyW'))
    .normalize()
    .applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
  const hurry = keys.has('ShiftLeft') || keys.has('ShiftRight')
  const precise = keys.has('Space')
  wish.multiplyScalar(precise ? 0.85 : hurry ? 3.05 : 2.08)
  velocity.lerp(wish, 1 - Math.exp(-(wish.lengthSq() ? 16 : 28) * dt))
  const old = player.clone()
  const bounds = [...world.colliders, ...world.gates.bounds]
  if (world.drawer.position.z > 1.18) {
    bounds.push([-2.78, -1.53, -2.36, -3.5 + world.drawer.position.z + 0.103])
  }
  // Substep a circular body. Resolve only the normal component, preserving sliding at corners.
  const steps = Math.ceil(dt / 0.012)
  for (let i = 0; i < steps; i++) {
    player.addScaledVector(velocity, dt / steps)
    resolveLocker(player, world.lid.rotation.y)
    resolveBody(player, bounds)
  }
  // The repeated window is a single spatial loop, with no puzzle cost.
  if (state.step === 'returned' && !state.passedWindow && player.x>5.85 && player.z<-.8) {
    state.passedWindow = true
    player.set(5.85,1.59,.96)
    $('world').animate([{opacity:0},{opacity:1}],550)
    staticFX()
    say('Същият прозорец. Столът още се върти.')
    return
  }
  const distance = old.distanceTo(player)
  stride += distance
  step = T.MathUtils.damp(step, Math.min(1, distance / Math.max(0.001, dt) / 2), 14, dt)
  if (Math.floor(stride / 0.7) > Math.floor((stride - distance) / 0.7)) {
    const side = Math.floor(stride / 0.7) % 2 ? 1 : -1
    contact(side * 0.21, 0, 0.052)
    if ((state.stage >= 8 && !state.ending) || state.denials) contact(-side * 0.91, 0.31, 0.043)
  }
  camera.position.copy(player)
  const sway = (step * Number($('motion').value)) / 100
  camera.position.y += Math.sin(stride * 8.976) * 0.009 * sway
  const lateral = Math.sin(stride * 4.488) * 0.009 * sway
  camera.position.x += lateral * Math.cos(yaw)
  camera.position.z -= lateral * Math.sin(yaw)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  // Ръката не стига по-далеч от погледа.
  if (state.plate && Math.hypot(player.x + 6.64, player.z - 2.75) > 2) {
    state.plate = false
    say('Пластината отскача.')
  }
}

let last = performance.now(),
  nextCall = 24,
  scan = 0
// HUD values often stay unchanged for minutes. Avoid replacing their DOM text each frame.
function showText(id, text) {
  const node = $(id)
  if (node.textContent !== text) node.textContent = text
}
function frame(now) {
  requestAnimationFrame(frame)
  const realTime = (now - last) / 1000
  const frameTime = Math.min(0.25, realTime)
  const dt = Math.min(0.09, frameTime)
  last = now
  if (!game.running && !startButton.disabled) return
  if (game.running) debug?.(realTime)
  if ($('log').open) return
  if ($('device').open && now - scan < 90) return
  scan = now
  elapsed += dt
  if (!state.past && !state.ending && game.running && !$('device').open) {
    liveTime += dt
    if (liveTime >= 60) {
      liveTime -= 60
      state.minute = (state.minute + 1) % 60
      if (!state.minute) state.hour = (state.hour + 1) % 24
    }
  }
  world.gates.update(dt, player)
  if (transition) transport(dt)
  else if (!game.busy && !$('device').open) walk(dt)
  if (game.running && !game.busy && !$('device').open) {
    if (ringing(state) && elapsed > ringAt) {
      bell()
      ringAt = elapsed + 6
    }
    if (elapsed > nextCall) {
      distant(state.stage >= 6)
      if (state.stage >= 4) contact(-0.87, 0.6)
      nextCall = elapsed + 31
    }
  }
  if (game.busy && !transition) {
    lineTime += frameTime
    if (crossing && lineTime >= thresholdTime) {
      crossing = false
      advance()
    } else if (!crossing && (!playing || track.ended) && lineTime >= autoTime) advance()
    if (!playing)
      $('advance').style.setProperty('--read', Math.min(100, (lineTime / autoTime) * 100) + '%')
  }
  world.animate(
    dt,
    elapsed,
    transition && state.past ? Math.min(1, transition.time * 1.6) : state.inserted ? 1 : 0,
    state.step === 'end',
    game.busy && $('speaker').textContent === 'Радев',
  )
  film.update(frameTime)
  positionSound(
    camera.position.x,
    camera.position.z,
    new T.Euler().setFromQuaternion(camera.quaternion, 'YXZ').y,
  )
  scene.updateMatrixWorld()
  if (!transition) $('snow').style.opacity = state.past ? 0.058 : 0.003
  const id = game.busy || $('device').open ? null : target()
  $('aim').classList.toggle('hot', !!id)
  const prompt = id
    ? entrances[id]
      ? (world.gates.doors.find(d=>d.id===id).open ? 'Затвори • ' : 'Отвори • ') + entrances[id]
      : id === 'drawer' && state.bureau && !state.past
        ? 'Затвори чекмеджето'
        : pieces[id] || names[id]
    : ''
  $('prompt').dataset.key = id === 'plate' ? 'Задръж E' : 'E / клик'
  showText('prompt',prompt)
  if ($('charge').value !== state.energy) $('charge').value = state.energy
  showText('units',state.energy + ' / 100')
  $('world').classList.toggle('actionable', !!id)
  showText('tasks',['01','02','03'].map((n,i)=> (state.done.includes(i+1)?'✓ ':'○ ')+n).join('   '))
  showText('date',state.past ? tapeStamp(state)+'  ВИКТОР' : 'OP.04  /  '+shiftDate(state)+'  '+clock(state))
  showText('goal',game.goal())
  showText('stationName',roomName())
  $('help').style.opacity = now - game.lastInput > 5500 ? '.16' : '1'
  showText('help',state.past ? 'T  Стоп   /   P  Пауза' : 'P  Пауза')
  if (elapsed > notice) showText('notice','')
  if (startButton.disabled) {
    captureRoom(renderer, scene)
    scene.matrixWorldAutoUpdate = false
  }
  bounce.position.set(-0.33, 0.32, -0.05).applyQuaternion(camera.quaternion).add(camera.position)
  bounce.updateMatrixWorld()
  bounce.intensity = state.energy <= 40 ? 0.55 : 0.23
  updateMonitor(state, elapsed)
  lens.render(state)
  if (startButton.disabled) {
    startButton.disabled = false
    startButton.textContent = 'Започни смяна'
    $('serviceStatus').textContent = 'На линия'
  }
}
window.addEventListener('keydown', (e) => {
  if (e.code==='KeyF' && !e.repeat && game.running && game.busy && !transition && eventName !== 'leave') {
    queue.length = 0
    advance()
    return
  }
  if (
    e.code === 'KeyT' &&
    !e.repeat &&
    game.running &&
    !game.busy &&
    state.past &&
    !document.querySelector('dialog[open]')
  )
    game.device.open('tv')
})
requestAnimationFrame(frame)
