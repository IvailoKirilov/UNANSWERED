import { resolveBody, resolveLocker } from './motion.js'
import { equipment } from './interface.js'
import { optics } from './optics.js'
import { captureRoom, loadStation } from './hd.js'
import * as T from 'three'
import { room } from './room.js'
import {
  act, ringing, titles,
  lampMode,
  evidenceMode,
  newGame,
  objective,
  currentDuty,
  workstations,
  dates,
  tape,
  bursts,
  sources,
  outputs,
  lines,
  towers,
} from './game.js'
import { bind } from './input.js'
import { stillness, tone, staticFX, contact, spool } from './audio.js'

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
  lastInput: 0,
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
// Dialogue advances only on a fresh use action. Keep the entire exchange in the field log.
let linesLeft = [], totalLines = 0, ringAt = 0
function nextLine() {
  const line = linesLeft.shift()
  $('speech').hidden = !line
  $('hud').classList.toggle('speaking', !!line)
  if (!line) return
  const split = line.indexOf(' / ')
  const name = split > 0 && split < 32 ? line.slice(0,split).trim() : 'STATION 04'
  setText('speaker', name)
  setText('lineText', name === 'STATION 04' ? line : line.slice(split+3).trim())
  setText('advance', (totalLines-linesLeft.length)+' / '+totalLines+'     E  ·  CLICK   '+(linesLeft.length?'NEXT':'BACK TO SHIFT'))
  tone(name === 'ELENA' ? 680 : 285, .09)
}
function say(message) {
  if (message.includes('\n')) {
    hold = 0
    $('notice').textContent = ''
    linesLeft = message.split('\n').filter(Boolean)
    totalLines = linesLeft.length
    nextLine()
    return
  }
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
  if (!$('speech').hidden) return
  if (game.focus) {
    mouse.x = T.MathUtils.clamp(mouse.x + (dx * 2) / innerWidth, -1, 1)
    mouse.y = T.MathUtils.clamp(mouse.y - (dy * 2) / innerHeight, -1, 1)
  } else {
    yaw -= dx * game.speed
    pitch = T.MathUtils.clamp(pitch - dy * game.speed, -1.47, 1.47)
  }
}
const names = {
  terminal: 'Duty terminal & phone', phone: 'Lift receiver', verify: 'Verify record', submit: 'File office copy', erase: 'Erase original',
  editor: 'Tape editor',
  join: 'Join recording',
  toolbox: 'Search field kit',
  scope: 'Phase monitor',
  patch: 'Patch bay',
  freq: 'Rate',
  phase: 'Phase',
  lock: 'Lock carrier',
  check: 'Test wiring',
  drawer: 'Desk drawer',
  paper: 'Read duty order',
  coat: 'Search coat',
  directory: 'Read channel index',
  door: 'Exit',
  locker: 'Supply locker',
  tv: 'VHS deck',
  fuse: 'Take ceramic fuse',
  vhs1: 'Take VHS I',
  vhs2: 'Take VHS II',
  vhs3: 'Take VHS III',
  bus: 'Emergency bus',
  map: 'Route board',
  clock: 'Relay clock',
  archive: 'Pulse archive',
  radio: 'Radio',
  socket: 'Fit ceramic fuse',
  test: 'F + click  /  Test bus',
  tune: 'Tune channel',
  listen: 'Listen',
  file: 'Report equipment fault',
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
  if (state.purge && id === 'verify') return 'Keep original · Cancel deletion'
  if (state.purge && id === 'erase') return 'Permanently erase both records'
  if (state.ending && ['send','listen','tune','file'].includes(id)) return 'Line closed'
  if (state.incoming && id === 'send') return state.past === 1 ? 'I hear you · SEND' : 'I promise · SEND'
  if (state.forwarded && id === 'send') return 'Answer Elena'
  if (!state.past && !state.locked && id === 'out2') return 'Unmarked socket'
  if (id === 'paper' && !state.past) return state.stage === 8 ? 'Examine carbon slip' : 'Read welcome letter'

  if (lampMode(state)) {
    if (id === 'key') return 'Reset lamps'
    if (id === 'link') return 'Check lamps'
    if (id.startsWith('node')) return 'Toggle  /  ' + towers[id.at(-1)]
  }
  if (state.sealed && (id === 'join' || id.startsWith('cut'))) return 'Evidence sealed'
  if (evidenceMode(state)) {
    if (id === 'join') return evidenceMode(state) === 'CUT' ? 'Cut office copy' : 'Seal evidence'
    if (id.startsWith('cut')) {
      const i = Number(id.at(-1))
      return (state.marked.includes(i) ? 'Unmark' : 'Review and mark') + '  /  ' + towers[i]
    }
  }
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
  if (id === 'socket' && (state.test || state.past === 1)) return 'Fuse installed'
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
  if (!$('speech').hidden) return nextLine()
  const id = target(true)
  if (!id) return
  if (id !== 'send') return use(undefined, id)
  if (state.stage === 11 || state.purge) return say(objective(state))
  if (state.incoming) {
    tone(510)
    return say(act(state,'send'))
  }
  if (state.forwarded) {
    say(act(state,'send'))
    stillness()
    return
  }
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
  if (blend || !$("speech").hidden) return
  if (!id || id === 'send' || (delta && !['tune', 'hour', 'minute', 'freq', 'phase'].includes(id)))
    return
  if (world.panels[id]) {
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
    state.stage >= 5 && state.stage <= 6 &&
    (state.aligned || state.stage >= 6)
  )
    Array.from(bursts[state.channel]).forEach((v, i) =>
      tone(760, v === '.' ? 0.13 : 0.56, 0.2 + i * 0.7),
    )
  if (id === 'verify' && state.stage === 3 && msg.includes('CONFLICT')) {
    staticFX()
    contact(-.9)
    $('glass').animate([{backgroundColor:'#010204'},{backgroundColor:'transparent'}],540)
  }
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
  if (won) $('hud').hidden = true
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
  if (!won) staticFX()
}
function transport(dt) {
  const tr = transition
  tr.time += dt
  // Compliance loops back to the same welcome letter before the end card.
  const loop = won && state.ending === 'Compliance'
  const f = Math.min(1, tr.time / (loop ? 6.2 : 1.9))
  if (loop && tr.time >= 1.9) {
    camera.position.set(-2.14,1.58,-2.18)
    camera.lookAt(-2.14,.92,-2.62)
    if (!tr.rang) {
      tr.rang = true
      tone(334,1.25,.78)
      tone(268,1.6,1.18)
    }
  }
  if (tr.enter) {
    const to = world.tv.localToWorld(new T.Vector3(-0.14, 0.774, 0.783))
    camera.position.lerpVectors(tr.from, to, f * f)
    camera.quaternion.slerpQuaternions(
      tr.q,
      world.tv.getWorldQuaternion(new T.Quaternion()),
      Math.min(1, f * 1.6),
    )
  }
  $('snow').style.opacity = loop ? Math.max(0,1-Math.abs(tr.time-1.9)*4) : won ? 0 : Math.min(1, f ** 4 * 1.7)
  if (f < 1) return
  if (won) {
    pause()
    $('restart').hidden = true
    $('start').hidden = true
    $('menu').querySelector('details').hidden = true
    $('menu').classList.add('complete')
    const answered = state.ending === 'Answered'
    $('slug').textContent = answered ? 'Incident 06   /   Reopened' : 'Operator 417   /   Access restored'
    $('serviceStatus').textContent = answered ? 'Assistance dispatched' : 'Incident closed'
    $('timecode').textContent = 'END OF TAPE'
    $('menu').querySelector('h1').textContent = state.ending.toUpperCase()
    $('intro').textContent =
      'Shift time  ' +
      Math.floor(shiftTime / 60) +
      'm ' +
      Math.floor(shiftTime % 60) +
      's   /   ' + (answered
        ? '23:48. The rain has stopped. The past cannot be changed. The present still can.'
        : 'No assistance requested. The next shift finds a letter on the desk. “Welcome to Station Four. Your predecessor left for personal reasons. All outstanding tasks have been processed.”')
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
    // Land at the deck before reading the next dialogue, even when movement is frozen.
    blend = null
    camera.position.copy(player)
    camera.rotation.set(pitch,yaw,0,'YXZ')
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
    if ((state.stage >= 8 && !state.ending) || state.denials) contact(-side * 0.91, 0.31, 0.043)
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
    if (id !== 'send' || !state.armed || !keys.has('KeyF')) hold = 0
    else if ((hold += dt) >= 2) {
      hold = 0
      say(act(state, 'send', { safe: true }))
      if (state.forwarded) $('world').animate([{opacity:0},{opacity:0,offset:.46},{opacity:1}],1450)
      tone(760, 1)
    }
  }
  setText('date',
    (state.past ? '● VHS 0' + state.past + ' · VIKTOR · ' + titles[state.past] : '04  /  417 · LIVE') + '    ' + dates[state.past])
  const duty = currentDuty(state)
  setText('stationName', workstations[duty.id][0])
  setText('goal', duty.goal)
  setText('help', game.focus ? (game.focus === duty.id ? 'Q  Back' : 'Q  Back · ' + workstations[duty.id][0]) : game.free ? 'Edge look   ·   P  Pause' : 'Shift  Hurry   ·   P  Pause')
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
  if (!won && game.running && !document.hidden && now - game.lastInput < 120000 && now - last < 5000) {
    shiftTime += Math.max(0, now - last) / 1000
  }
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
  if (game.running && ringing(state) && elapsed > ringAt && $('speech').hidden) {
    for (const delay of [0,.16,.32,.71,.87]) tone(870,.22,delay)
    ringAt = elapsed + 4
  }
  if (game.running && !state.ending && elapsed > nextCall) {
    // A distant answering call becomes a single low note after the last tape.
    tone(state.stage >= 8 ? 76 : 334, 1.3)
    if (state.stage < 8) tone(268, 1.8, 0.47)
    if (state.stage >= 5)
      for (let i = 0; i < 3; i++) {
        contact((state.stage >= 8 && !state.ending) ? 0.94 : -0.83, 0.56 + [0, 0.32, 0.94][i], 0.091)
      }
    nextCall = elapsed + ((state.stage >= 8 && !state.ending) ? 13 : 34)
  }
  world.animate(dt, elapsed, transition?.enter ? Math.min(1, transition.time * 1.7) : 0, won, !$('speech').hidden && $('speaker').textContent === 'SUPERVISOR')
  // Update once for both interaction and rendering, including during tape playback.
  scene.updateMatrixWorld()
  if (game.running) {
    if (!started) {
      started = true
      say('FIRST SHIFT   /   Press I for the field log and station layout.')
    }
    if (transition) transport(dt)
    else {
      if (!$('speech').hidden) velocity.setScalar(0)
      else if (game.focus) {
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
