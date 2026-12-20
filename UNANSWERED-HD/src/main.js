import { resolveBody, resolveLocker } from './motion.js'
import { equipment } from './equipment.js'
import { optics } from './optics.js'
import { captureRoom, loadStation } from './hd.js'
import * as T from 'three'
import { room } from './room.js'
import { newGame, site, steps, names, clock, ringing, dates, intro, ending } from './game.js'
import { linesBG } from './lines.js'
import voices from './voices.js'
import { positionSound } from './audio.js'
import { bind } from './input.js'
import { machine, bell, distant, recording, tone, staticFX, contact, spool } from './audio.js'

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
// Reject rays outside the local bounds before testing detailed meshes triangle by triangle.
scene.traverse((object) => {
  if (object.isMesh && !object.geometry.boundingBox) object.geometry.computeBoundingBox()
})
const ray = new T.Raycaster(),
  mouse = new T.Vector2(),
  keys = new Set()
const player = new T.Vector3(0.2, 1.59, 0.88)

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
  overhead = false
function resetInput() {
  edge.setScalar(0)
  velocity.setScalar(0)
}
const game = {
  state,
  keys,
  resetInput,
  running: false,
  busy: false,
  lastInput: 0,
  resize,
  look,
  press,
  sequence,
  goal: (hint) => steps[state.step][hint ? 2 : 1],
  say,
  edge: (x, y) => edge.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
  cursor: () => mouse.set(0, 0),
  pauseVoice: () => track.pause(),
  onStart() {
    if (!started) {
      started = true
      document.body.classList.add('cinema')
      talk(intro, () => {
        document.body.classList.remove('cinema')
        machine('door')
        say('WASD • движение     E • действие     I • дневник и план')
      })
    } else if (playing) {
      track.volume = ($('voice').value * $('sound').value) / 10000
      track.play().catch(() => {})
    }
  },
}
game.device = equipment(game)
// Soft bounce in a close inspection keeps dark enamel legible without lighting the entire wall.
const bounce = new T.PointLight(0xffe6c6, 0, 2.55, 1.6)
scene.add(bounce)
const lens = optics(renderer, scene, camera)
const pause = bind(game)
function resize() {
  camera.fov = Number($('fov').value)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.5, 2560 / innerWidth, 1440 / innerHeight) * Number($('quality').value),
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
function talk(lines, done) {
  game.busy = true
  resetInput()
  keys.clear()
  queue = [...lines]
  after = done
  advance()
}
function advance() {
  track.pause()
  $('advance').style.setProperty('--read', '0%')
  playing = false
  if (!queue.length) {
    overhead = false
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
  overhead = (id >= 282 && id <= 286) || (id >= 228 && id <= 232)
  if (id === 125 || id === 129 || id === 240 || id === 341) staticFX()
  if (id === 150 || id === 159 || id === 291) distant(true)
  if (id === 109) [330, 392, 494].forEach((f, i) => tone(f, 0.18, i * 0.23))
  $('speaker').textContent = actor
  $('lineText').textContent = text
  $('advance').textContent = 'E   /   Клик     Напред'
  if (voices[id] && +$('voice').value && +$('sound').value) {
    track.src = 'data:audio/mpeg;base64,' + voices[id]
    track.volume = ($('voice').value * $('sound').value) / 10000
    playing = true
    track.play().catch(() => {
      playing = false
    })
  } else if (!voices[id]) machine('focus')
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
    talk(lines, () => {
      if (state.step === 'end') complete()
      if (old === 'test' || old === 'overtime') bell()
      if (old === 'gain') staticFX()
    })
  if (before !== state.past) {
    game.busy = true
    spool(!!state.past)
    transition = { time: 0, finish, from: camera.position.clone(), q: camera.quaternion.clone() }
  } else {
    if (old === 'leave') {
      const from = camera.position.clone(),
        q = camera.quaternion.clone(),
        exit = new T.Vector3(1, 1.59, 3.77)
      const heading = new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI, 0))
      const start = performance.now()
      function cross(now) {
        if (!game.running || state.step !== 'end') return
        const f = T.MathUtils.smoothstep(now - start, 0, 1900)
        camera.position.lerpVectors(from, exit, f)
        camera.quaternion.slerpQuaternions(q, heading, Math.min(1, f * 3))
        if (f < 1) requestAnimationFrame(cross)
      }
      requestAnimationFrame(cross)
    }
    if (old === 'loop') {
      player.set(-1.65, 1.59, -1.15)
      yaw = 0.67
      pitch = -0.12
      camera.position.copy(player)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      $('world').animate([{ opacity: 0 }, { opacity: 1 }], 800)
      staticFX()
    }
    if (old === 'august') tone(554, 0.6, 0.35)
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
  const fraction = T.MathUtils.smoothstep(f, 0, 0.65)
  camera.position.lerpVectors(tr.from, point, fraction)
  camera.quaternion.slerpQuaternions(tr.q, q, fraction)
  $('snow').style.opacity = Math.sin(Math.PI * f) ** 4 * 0.9
  if (f >= 1) {
    if (state.past) {
      player.set(-1.53, 1.59, -0.84)
      yaw = 0.35
      pitch = -0.19
    } else if (beforeModule()) {
      player.set(5.58, 1.59, 1.68)
      yaw = -Math.PI / 2
      pitch = -0.08
    } else {
      player.set(-4.84, 1.59, 0.05)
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
  $('menu').querySelector('h1').textContent = state.ending.toUpperCase()
  $('intro').textContent = ending(state)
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
  if (!hit) return
  let id
  for (let p = hit.object; p; p = p.parent) {
    if (p.userData.panel) id = p.userData.panel
    else if (p.userData.id) id = p.userData.id
  }
  if (id === 'terminal' && site(state) === 'phone') return 'phone'
  const alt = {
    editor: 'camera',
    archive: 'camera',
    patch: 'module',
    scope: 'module',
    bus: 'shelf',
    directory: 'radio',
    drawer: 'paper',
    fuse: 'locker',
  }
  return alt[id] || (names[id] ? id : null)
}
function press() {
  if (transition) return
  if (game.busy) return advance()
  const id = target()
  if (!id) return
  if (id === 'paper' && !state.past) state.bureau = !state.bureau
  if (id === 'bed' && state.step === 'friend') return talk([150])
  machine(id === 'paper' ? 'paper' : 'focus')
  game.device.open(id)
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
  const bounds = [...world.colliders]
  if (state.bureau) {
    bounds.push([-2.78, -1.53, -2.36, -3.5 + world.drawer.position.z + 0.055])
  }
  // Substep a circular body. Resolve only the normal component, preserving sliding at corners.
  const steps = Math.ceil(dt / 0.012)
  for (let i = 0; i < steps; i++) {
    player.addScaledVector(velocity, dt / steps)
    resolveLocker(player, world.lid.rotation.y)
    resolveBody(player, bounds)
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
}

let last = performance.now(),
  nextCall = 24,
  scan = 0
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.09, (now - last) / 1000)
  last = now
  if (!game.running && !startButton.disabled) return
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
  if (overhead) {
    camera.position.set(-1.6, 2.7, -2.14)
    camera.rotation.set(-1.23, -0.04, 0.016, 'YXZ')
  }
  positionSound(player.x, player.z, yaw)
  world.animate(
    dt,
    elapsed,
    transition ? Math.min(1, transition.time * 1.6) : state.inserted ? 1 : 0,
    state.step === 'end',
    game.busy && $('speaker').textContent === 'Радев',
  )
  scene.updateMatrixWorld()
  if (!transition) $('snow').style.opacity = state.past ? 0.058 : 0.003
  const id = game.busy || $('device').open ? null : target()
  $('aim').classList.toggle('hot', !!id)
  $('prompt').textContent = id ? names[id] : ''
  $('prompt').dataset.key = 'E'
  const freeze = ['memory', 'cancel', 'mute'].includes(state.step)
  const date =
    state.past === 3
      ? state.step === 'report'
        ? 5
        : ['loop', 'friend'].includes(state.step)
          ? 3
          : 4
      : state.past
  $('date').textContent =
    (state.past ? (freeze ? '■ ' : '▶ ') + 'VHS 0' + state.past + '  ВИКТОР' : 'OP.04') +
    '  /  ' +
    dates[date] +
    '  ' +
    clock(state)
  $('goal').textContent = game.goal()
  $('stationName').textContent = player.x < -4 ? 'Архив' : player.x > 4 ? 'Сервизно' : 'Операторска'
  $('help').style.opacity = now - game.lastInput > 5500 ? '.16' : '1'
  $('help').textContent = state.past ? 'T  Стоп   /   P  Пауза' : 'P  Пауза'
  if (elapsed > notice) $('notice').textContent = ''
  if (startButton.disabled) {
    captureRoom(renderer, scene)
    scene.matrixWorldAutoUpdate = false
  }
  bounce.position.set(-0.33, 0.32, -0.05).applyQuaternion(camera.quaternion).add(camera.position)
  bounce.updateMatrixWorld()
  bounce.intensity = state.energy <= 40 ? 0.55 : 0.23
  lens.render(state)
  if (startButton.disabled) {
    startButton.disabled = false
    startButton.textContent = 'Започни смяна'
    $('serviceStatus').textContent = 'На линия'
  }
}
window.addEventListener('keydown', (e) => {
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
