import * as T from 'three'
import { room } from './room.js'
import { act, newGame, objective, dates, tape, pulse, lines, towers } from './game.js'
import { bind } from './input.js'
import { tone, staticFX } from './audio.js'

const $ = (id) => document.getElementById(id)
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(64, 1, 0.025, 40)
const renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
scene.background = new T.Color(0x051010)
scene.fog = new T.FogExp2(0x061516, 0.047)
const state = newGame(),
  world = room(scene, state)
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
const game = {
  running: false,
  state,
  keys,
  speed: 0.0021,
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
const pause = bind(game)
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(1, 1920 / innerWidth))
  renderer.setSize(innerWidth, innerHeight, false)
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
  game.focus = null
  mouse.set(0, 0)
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
  tune: 'Wheel  /  Tune',
  listen: 'Listen',
  file: 'File as static',
  send: 'F + hold click  /  Send',
  key: 'Insert override',
  link: 'Link route',
  hour: 'Click or wheel  /  Hour',
  minute: 'Click or wheel  /  Minute',
  release: 'F + click  /  Release',
  short: 'Short pulse',
  long: 'Long pulse',
}
function label(id) {
  if (!id) return ''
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
function target() {
  camera.updateMatrixWorld()
  ray.setFromCamera(mouse, camera)
  ray.far = game.focus ? 4 : 2.55
  const hit = ray.intersectObjects(scene.children, true).find((hit) => {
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
  if (target() !== 'send') return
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
function use(delta) {
  const id = target()
  if (!id || id === 'send' || (delta && !['tune', 'hour', 'minute'].includes(id))) return
  if (id === 'tune' && !delta) {
    say('Turn the dial with the mouse wheel.')
    return
  }
  if (world.panels[id] && !(id === 'clock' && state.past === 3 && state.buried)) {
    game.focus = id
    mouse.set(0, 0)
    tone(175)
    return
  }
  const past = state.past
  if (id === 'tv' && !past && tape(state)) {
    begin(true)
    return
  }
  const msg = act(state, id, { safe: keys.has('KeyF'), delta })
  if (world.parts[id]) world.parts[id].position.z = -0.004
  if (id === 'drawer' || id === 'locker') {
    tone(94, 0.45)
    tone(132, 0.25, 0.24)
  }
  if (id === 'file' || id === 'listen') staticFX()
  tone(id === 'long' ? 460 : 210, id === 'long' ? 0.5 : 0.13)
  if (id === 'listen' && !state.past && state.channel === 4 && state.stage >= 6)
    Array.from(pulse).forEach((v, i) => tone(760, v === '.' ? 0.13 : 0.56, 0.2 + i * 0.55))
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
  game.busy = true
  keys.clear()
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
    const to = world.tv.localToWorld(new T.Vector3(-0.107, 0.675, 0.83))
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
  const x = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
  const z = Number(keys.has('KeyS')) - Number(keys.has('KeyW'))
  const v = new T.Vector3(x, 0, z).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
  v.multiplyScalar(dt * 2.15)
  const bounds = [...world.colliders]
  if (state.drawer && !state.past) {
    // Step back from a drawer opening against the player instead of snapping sideways.
    if (player.x > -2.85 && player.x < -1.48 && player.z < -1.51) player.z = -1.51
    bounds.push([-2.59, -1.74, -2.36, -1.77])
  }
  if (state.cabinet && !state.past) bounds.push([-0.98, -0.61, 1.64, 2.95])
  // Resolve one axis at a time for sliding. The padding is the player's radius.
  for (const axis of ['x', 'z']) {
    player[axis] += v[axis]
    const limit = axis === 'x' ? 3.57 : 3.05
    player[axis] = T.MathUtils.clamp(player[axis], -limit, limit)
    for (const [a, b, c, d] of bounds) {
      if (
        player.x > a - 0.26 &&
        player.x < b + 0.26 &&
        player.z > c - 0.26 &&
        player.z < d + 0.26
      ) {
        const [lo, hi] = axis === 'x' ? [a - 0.26, b + 0.26] : [c - 0.26, d + 0.26]
        player[axis] = player[axis] < (lo + hi) / 2 ? lo : hi
      }
    }
  }
  camera.position.copy(player)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
}
function inspect() {
  const g = world.panels[game.focus]
  const dist = g.userData.distance * Math.max(1, 1.1 / camera.aspect)
  camera.position.copy(g.localToWorld(new T.Vector3(0, 0, dist)))
  g.getWorldQuaternion(camera.quaternion)
}
function hud(dt) {
  const id = game.busy ? null : target()
  if (hold) {
    if (id !== 'send' || !keys.has('KeyF')) hold = 0
    else if ((hold += dt) >= 2) {
      hold = 0
      say(act(state, 'send', { safe: true }))
      tone(760, 1)
    }
  }
  $('date').textContent =
    (state.past ? '● PLAY 0' + state.past : '06  /  LIVE') + '    ' + dates[state.past]
  $('goal').textContent = objective(state)
  $('help').textContent = game.focus
    ? 'Q  /  BACK     I  /  LOG'
    : game.free
      ? 'DRAG LOOK   /   P PAUSE'
      : 'WASD   /   CLICK USE   /   ESC PAUSE'
  $('prompt').textContent = hold ? 'SENDING   ' + Math.floor(hold * 50) + '%' : label(id)
  $('prompt').style.top = game.focus ? '87%' : '82%'
  $('aim').className = id ? 'hot' : ''
  $('aim').style.left = 50 + mouse.x * 50 + '%'
  $('aim').style.top = 50 - mouse.y * 50 + '%'
  if (elapsed > notice) $('notice').textContent = ''
}
let shiftTime = 0
let last = performance.now(),
  nextCall = 24
function frame(now) {
  if (game.running) shiftTime += (now - last) / 1000
  const dt = Math.min(0.06, (now - last) / 1000)
  last = now
  if (!started && !game.running) {
    camera.position.set(-1.3, 1.57, 1.31)
    camera.lookAt(0.02, 1.44, -2.77)
  } else if (!game.running || $('log').open) {
    requestAnimationFrame(frame)
    return
  }
  elapsed += dt
  if (game.running && elapsed > nextCall) {
    // A distant answering call becomes a single low note after the last tape.
    tone(state.stage >= 8 ? 76 : 334, 1.3)
    if (state.stage < 8) tone(268, 1.8, 0.47)
    nextCall = elapsed + 34
  }
  world.animate(dt, elapsed, transition?.enter ? Math.min(1, transition.time * 1.7) : 0, won)
  if (game.running) {
    if (!started) {
      started = true
      say('AUTOMATIC LOCKDOWN   /   One unanswered call. Search the desk drawer.')
    }
    if (transition) transport(dt)
    else {
      if (game.focus) inspect()
      else walk(dt)
      scene.updateMatrixWorld()
      $('snow').style.opacity = state.past ? 0.076 : 0.019
    }
    hud(dt)
  }
  renderer.render(scene, camera)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
