import { resolveBody, resolveLocker } from './motion.js'
import { equipment } from './interface.js'
import { optics } from './optics.js'
import { captureRoom, loadStation } from './hd.js'
import * as T from 'three'
import { room } from './room.js'
import {
  act,
  newGame,
  objective,
  dates,
  tape,
  bursts,
  sources,
  outputs,
  lines,
  towers,
} from './game.js'
import { bind } from './input.js'
import { tone, staticFX, contact, spool } from './audio.js'

const $ = (id) => document.getElementById(id)
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(64, 1, 0.025, 40)
const renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: false })
// Draw close opaque equipment before the walls and the forest behind it.
renderer.setOpaqueSort((a,b) => a.groupOrder-b.groupOrder || a.renderOrder-b.renderOrder ||
  a.z-b.z || a.material.id-b.material.id || a.id-b.id)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
scene.background = new T.Color(0x051010)
scene.fog = new T.FogExp2(0x061516, 0.047)
const startButton = $('start')
await loadStation(
  renderer,
  scene,
  (percent) => (startButton.textContent = 'Loading HD  ' + percent + '%'),
).catch((error) => {
  startButton.textContent = 'Loading failed • reload'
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
  notice = 0,
  transition = null,
  hold = 0,
  won = false,
  started = false
const velocity = new T.Vector3(),
  edge = new T.Vector2()
let stride = 0,
  step = 0,
  blend = null
function shiftView() {
  blend = { from: camera.position.clone(), q: camera.quaternion.clone(), t: 0 }
  velocity.setScalar(0)
  edge.setScalar(0)
}
function resetInput() {
  hold = 0
  edge.setScalar(0)
  velocity.setScalar(0)
}
const game = {
  resetInput,
  edge: (x, y) => edge.set((x / innerWidth) * 2 - 1, (y / innerHeight) * 2 - 1),
  running: false,
  state,
  keys,
  speed: 0.00175,
  focus: null,
  busy: false,
  free: false,
  goal: (hint) => objective(state, hint),
  resize,
  say,
  look,
  use,
  press,
  back,
  cancel: () => (hold = 0),
  cursor: (x, y) => mouse.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
}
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
$('snow').style.backgroundImage = 'url(' + grain.toDataURL() + ')'
function say(message) {
  $('notice').textContent = message
  notice = elapsed + Math.max(3, Math.min(11, message.length * 0.068))
}
function back() {
  if (game.focus) shiftView()
  game.focus = null
  if (!game.free) mouse.set(0, 0)
  hold = 0
}
function look(dx, dy) {
  if (game.focus) {
    mouse.x = T.MathUtils.clamp(mouse.x + (dx * 2) / innerWidth, -1, 1)
    mouse.y = T.MathUtils.clamp(mouse.y - (dy * 2) / innerHeight, -1, 1)
  } else {
    yaw -= dx * game.speed
    pitch = T.MathUtils.clamp(pitch - dy * game.speed, -1.47, 1.47)
  }
}
const names = {
  editor: 'Tape editor',
  join: 'Join recording',
  toolbox: 'Search toolbox',
  scope: 'Phase monitor',
  patch: 'Patch bay',
  freq: 'Rate',
  phase: 'Phase',
  lock: 'Lock carrier',
  check: 'Test wiring',
  drawer: 'Desk drawer',
  paper: 'Read duty order',
  coat: 'Search coat',
  directory: 'Read directory',
  door: 'Exit',
  locker: 'Supply locker',
  tv: 'VHS deck',
  fuse: 'Take ceramic fuse',
  vhs1: 'Take VHS I',
  vhs2: 'Take VHS II',
  vhs3: 'Take VHS III',
  bus: 'Relay panel',
  map: 'Route board',
  clock: 'Relay clock',
  archive: 'Pulse archive',
  radio: 'Transceiver',
  socket: 'Fit ceramic fuse',
  test: 'F + click  /  Test bus',
  tune: 'Tune channel',
  listen: 'Listen',
  file: 'File as static',
  send: 'F + hold click  /  Send',
  key: 'Insert override',
  link: 'Link route',
  hour: 'Hour',
  minute: 'Minute',
  release: 'F + click  /  Release',
  short: 'Short pulse',
  long: 'Long pulse',
}
function label(id) {
  if (!id) return ''
  if (id.startsWith('cut'))
    return (
      (state.picked < 0
        ? 'Lift  /  '
        : state.picked === +id.at(-1)
          ? 'Return  /  '
          : 'Swap with  /  ') + towers[id.at(-1)]
    )
  if (id.startsWith('src')) return 'Connect  /  ' + sources[id.at(-1)]
  if (id.startsWith('out')) return 'To  /  ' + outputs[id.at(-1)]
  if (id.startsWith('line')) return 'Breaker  /  ' + lines[id.at(-1)]
  if (id.startsWith('node')) return 'Select  /  ' + towers[id.at(-1)]
  if (id === 'paper' && state.past === 1) return 'Read training sheet'
  if (id === 'send' && state.past === 3) return 'Request dispatch'
  if (id === 'socket' && state.test) return 'Fuse installed'
  if (id === 'tv' && !state.past && tape(state)) return 'Insert & play VHS ' + tape(state)
  if (id === 'link' && state.past === 2) return 'Sign inspection'
  return names[id] || ''
}
// Test the nearest surface of the entire room. A solid lid blocks everything behind it.
function target(refresh = false) {
  if (blend || game.busy) return
  camera.updateMatrixWorld()
  ray.far = game.focus ? Math.max(4, 3 / camera.aspect) : 2.85
  if (!refresh && cached.panel === game.focus && cached.point.equals(mouse) &&
      cached.view.equals(camera.matrixWorld) && cached.projection.equals(camera.projectionMatrix) &&
      elapsed - cached.time < .05) return cached.id
  const id = probe()
  cached.view.copy(camera.matrixWorld)
  cached.projection.copy(camera.projectionMatrix)
  cached.panel = game.focus
  cached.point.copy(mouse)
  cached.time = elapsed
  cached.id = id
  return id
}
const cached = { point: new T.Vector2(), view: new T.Matrix4(), projection: new T.Matrix4() }
function probe() {
  const exact = pick(mouse)
  if (exact || !game.focus) return exact
  // Probe a small screen-space margin for recessed switches. Each ray still tests occlusion.
  const radius = Math.min(7, innerHeight * 0.008)
  for (const [x, y] of offsets) {
    sample.set(mouse.x + 2*x*radius/innerWidth, mouse.y + 2*y*radius/innerHeight)
    const nearby = pick(sample)
    if (nearby) return nearby
  }
}
const offsets = [[0,1],[0,-1],[1,0],[-1,0]]
const sample = new T.Vector2()
function pick(point) {
  ray.setFromCamera(point, camera)
  const hit = ray.intersectObjects(game.focus ? [world.panels[game.focus]] : scene.children, true).find((hit) => {
    for (let o = hit.object; o; o = o.parent) if (!o.visible) return false
    return true
  })
  if (!hit) return
  let id, panel
  for (let obj = hit.object; obj; obj = obj.parent) {
    id ??= obj.userData.id
    panel ??= obj.userData.panel
  }
  if (game.focus) return game.focus === panel ? id : null
  return panel || id
}
function press() {
  const id = target(true)
  if (!id) return
  if (id !== 'send') return use(undefined, id)
  if (state.past) {
    say(
      state.past === 3
        ? 'My thumb stops on the switch. They’ll pull my report if I send a crew.'
        : 'The transmitter is in training mode.',
    )
    return
  }
  if (keys.has('KeyF') && state.armed && state.channel === 6 && state.stage === 10) hold = 0.001
  else say('Listen on the linked rescue channel, then hold F and SEND together.')
}
function use(delta, id = target(true)) {
  if (blend) return
  if (!id || id === 'send' || (delta && !['tune', 'hour', 'minute', 'freq', 'phase'].includes(id)))
    return
  if (world.panels[id] && !(id === 'clock' && state.past === 3 && state.buried)) {
    shiftView()
    notice = 0
    $('notice').textContent = ''
    game.focus = id
    if (!game.free) mouse.set(0, 0)
    tone(175)
    return
  }
  cached.time = -Infinity
  const past = state.past
  if (id === 'tv' && !past && tape(state)) {
    begin(true)
    return
  }
  const before = Number(state.buried) + state.denials
  const msg = act(state, id, { safe: keys.has('KeyF'), delta })
  if (id === 'file' && Number(state.buried) + state.denials !== before) {
    contact(0.87, 0.75)
    contact(-0.95, 1.07)
    spool(false)
  }
  if (world.parts[id]) world.parts[id].position.z = -0.004
  if (id === 'join' || id.startsWith('cut')) {
    tone(122, 0.32)
    tone(83, 0.14, 0.12)
  }
  if (id === 'drawer' || id === 'locker') {
    tone(94, 0.45)
    tone(132, 0.25, 0.24)
  }
  if (id === 'file' || id === 'listen') staticFX()
  tone(id === 'long' ? 460 : 210, id === 'long' ? 0.5 : 0.13)
  if (
    id === 'listen' &&
    !state.past &&
    bursts[state.channel] &&
    state.stage >= 5 &&
    (state.aligned || state.stage >= 6)
  )
    Array.from(bursts[state.channel]).forEach((v, i) =>
      tone(760, v === '.' ? 0.13 : 0.56, 0.2 + i * 0.55),
    )
  if (msg === 'ESCAPED') {
    won = true
    begin(false)
    return
  }
  if (past && !state.past) {
    begin(false, msg)
    return
  }
  say(msg)
}
function begin(enter, message) {
  if (!won) spool(enter)
  game.busy = true
  keys.clear()
  blend = null
  velocity.setScalar(0)
  edge.setScalar(0)
  hold = 0
  transition = {
    enter,
    message,
    time: 0,
    from: camera.position.clone(),
    q: camera.quaternion.clone(),
  }
  $('notice').textContent = ''
  notice = 0
  staticFX()
}
function transport(dt) {
  const tr = transition
  tr.time += dt
  const f = Math.min(1, tr.time / 1.9)
  if (tr.enter) {
    const to = world.tv.localToWorld(new T.Vector3(-0.14, 0.774, 0.783))
    camera.position.lerpVectors(tr.from, to, f * f)
    camera.quaternion.slerpQuaternions(
      tr.q,
      world.tv.getWorldQuaternion(new T.Quaternion()),
      Math.min(1, f * 1.6),
    )
  }
  $('snow').style.opacity = won ? 0 : Math.min(1, f ** 4 * 1.7)
  if (f < 1) return
  if (won) {
    pause()
    $('restart').hidden = true
    $('start').hidden = true
    $('menu').querySelector('details').hidden = true
    $('menu').classList.add('complete')
    $('slug').textContent = 'Incident 06   /   Inquiry reopened'
    $('serviceStatus').textContent = 'Dispatch confirmed'
    $('timecode').textContent = 'END OF TAPE'
    $('menu').querySelector('h1').textContent = 'ESCAPED'
    $('intro').textContent =
      'Shift time  ' +
      Math.floor(shiftTime / 60) +
      'm ' +
      Math.floor(shiftTime % 60) +
      's   /   Both climbers recovered. The inquiry reopens at dawn. You leave the line open until the last voice is off the tower.'
    $('restart').hidden = false
    $('restart').textContent = 'Play again'
  } else {
    if (tr.enter) {
      tr.message = act(state, 'tv')
      player.set(0.2, 1.59, 0.88)
      yaw = 0
      pitch = -0.12
    } else {
      player.set(1.35, 1.59, -1.07)
      yaw = 0
      pitch = -0.14
    }
    document.body.classList.toggle('past', !!state.past)
    back()
    say(tr.message)
    tone(92, 1)
  }
  transition = null
  game.busy = false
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
  wish.multiplyScalar(precise ? 0.85 : hurry ? 3.05 : 1.88)
  velocity.lerp(wish, 1 - Math.exp(-(wish.lengthSq() ? 21 : 36) * dt))
  const old = player.clone()
  const bounds = [...world.colliders]
  if (!state.past) {
    bounds.push([-2.78, -1.53, -2.36, -3.5 + world.drawer.position.z + 0.055])
    if (state.archive) bounds.push([2.24, 3.46, 2.46, 2.86])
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
    if (state.past === 4 || state.denials) contact(-side * 0.91, 0.31, 0.043)
  }
  camera.position.copy(player)
  const sway = step * Number($('motion').value) / 100
  camera.position.y += Math.sin(stride * 8.976) * 0.009 * sway
  const lateral = Math.sin(stride * 4.488) * 0.009 * sway
  camera.position.x += lateral * Math.cos(yaw)
  camera.position.z -= lateral * Math.sin(yaw)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
}
function inspect() {
  const g = world.panels[game.focus]
  const dist = g.userData.distance * Math.max(1, 1.1 / camera.aspect) *
    (Math.tan(32 * Math.PI / 180) / Math.tan(camera.fov * Math.PI / 360))
  camera.position.copy(g.localToWorld(new T.Vector3(0, 0, dist)))
  g.getWorldQuaternion(camera.quaternion)
}
function setText(id, text) {
  const node = $(id)
  if (node.textContent !== text) node.textContent = text
}
function hud(dt) {
  equipment(game.busy ? null : game.focus, state)
  const id = target()
  if (hold) {
    if (id !== 'send' || !keys.has('KeyF')) hold = 0
    else if ((hold += dt) >= 2) {
      hold = 0
      say(act(state, 'send', { safe: true }))
      tone(760, 1)
    }
  }
  setText('date',
    (state.past ? '● PLAY 0' + state.past : '06  /  LIVE') + '    ' + dates[state.past])
  setText('goal', objective(state))
  setText('help', game.focus ? 'Q  Back' : game.free ? 'Edge look   ·   P  Pause' : 'Shift  Hurry   ·   P  Pause')
  const dial = ['tune', 'hour', 'minute', 'freq', 'phase'].includes(id)
  const prompt = $('prompt')
  setText('prompt', hold ? 'Transmitting   ' + Math.floor(hold * 50) + '%' : label(id))
  const key = dial ? 'E / Scroll' : ['test','release','send'].includes(id) ? '' : 'E'
  if (prompt.dataset.key !== key) prompt.dataset.key = key
  prompt.style.setProperty('--sent', hold * 50 + '%')
  $('hud').classList.toggle('inspecting', !!game.focus)
  $('aim').classList.toggle('hot', !!id)
  $('aim').style.left = 50 + mouse.x * 50 + '%'
  $('aim').style.top = 50 - mouse.y * 50 + '%'
  if (elapsed > notice && $('notice').textContent) $('notice').textContent = ''
}
let shiftTime = 0
let last = performance.now(),
  nextCall = 24
function frame(now) {
  if (game.running && !$('log').open) shiftTime += Math.max(0, now - last) / 1000
  const dt = T.MathUtils.clamp((now - last) / 1000, 0, 0.1)
  last = now
  if (!started && !game.running) {
    camera.position.set(0.22, 1.457, -0.94)
    camera.lookAt(0.805 + 0.028 * Math.sin(elapsed * 0.27), 1.37, -2.83)
  } else if (!game.running || $('log').open) {
    requestAnimationFrame(frame)
    return
  }
  elapsed += dt
  if (game.running && elapsed > nextCall) {
    // A distant answering call becomes a single low note after the last tape.
    tone(state.stage >= 8 ? 76 : 334, 1.3)
    if (state.stage < 8) tone(268, 1.8, 0.47)
    if (state.stage >= 5)
      for (let i = 0; i < 3; i++) {
        contact(state.past === 4 ? 0.94 : -0.83, 0.56 + [0, 0.32, 0.94][i], 0.091)
      }
    nextCall = elapsed + (state.past === 4 ? 13 : 34)
  }
  world.animate(dt, elapsed, transition?.enter ? Math.min(1, transition.time * 1.7) : 0, won)
  // Update once for both interaction and rendering, including during tape playback.
  scene.updateMatrixWorld()
  if (game.running) {
    if (!started) {
      started = true
      say('AUTOMATIC LOCKDOWN   /   One unanswered call. Find Martin’s desk key.')
    }
    if (transition) transport(dt)
    else {
      if (game.focus) {
        inspect()
        look((+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * dt * 550,
          (+keys.has('ArrowDown') - +keys.has('ArrowUp')) * dt * 550)
      }
      else walk(dt)
      if (blend) {
        const t = T.MathUtils.smoothstep((blend.t += dt), 0, 0.29)
        camera.position.lerp(blend.from, 1 - t)
        camera.quaternion.slerp(blend.q, 1 - t)
        if (t >= 1) blend = null
      }
      $('snow').style.opacity = state.past ? 0.076 : 0.004
    }
    hud(dt)
  }
  if (startButton.disabled) {
    captureRoom(renderer, scene)
    scene.matrixWorldAutoUpdate = false
  }
  bounce.position.set(-0.33, 0.32, -0.05).applyQuaternion(camera.quaternion).add(camera.position)
  bounce.updateMatrixWorld()
  bounce.intensity = T.MathUtils.damp(
    bounce.intensity,
    game.focus && !transition ? (game.focus === 'editor' ? 0.29 : 1.04) : 0,
    11,
    dt,
  )
  lens.render(state)
  if (startButton.disabled) {
    startButton.disabled = false
    startButton.textContent = 'Begin shift'
    $('serviceStatus').textContent = 'Line open'
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
