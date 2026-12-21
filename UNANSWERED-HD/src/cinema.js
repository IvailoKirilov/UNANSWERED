import * as T from 'three'
import { machine, bell } from './audio.js'

// Positions and sight lines in station coordinates, in metres. Cuts follow the
// dialogue cue so changing a recording's duration doesn't desynchronise the edit.
const shots = {
  hill: [
    [-2.8, 1.56, -4.06],
    [0.65, 1.56, -4.72],
    [0.9, 1.54, -10.5],
  ],
  arrival: [
    [1.55, 1.86, -5.38],
    [0.88, 1.98, -4.79],
    [-0.48, 2.38, -2.62],
  ],
  entrance: [
    [-0.3, 1.46, 1.34],
    [0.51, 1.29, 1.87],
    [0.98, 1.4, 3.35],
  ],
  lock: [
    [0.94, 1.27, 2.13],
    [0.73, 1.14, 2.57],
    [0.54, 1.12, 3.21],
  ],
  phone: [
    [-2.67, 1.49, -1.69],
    [-3.13, 1.74, -2.07],
    [-3.25, 1.73, -3.04],
  ],
  receiver: [
    [-3.66, 1.48, -2.15],
    [-3.51, 1.87, -2.4],
    [-3.47, 1.69, -2.96],
  ],
  radio: [
    [0.35, 1.52, -1.36],
    [-0.36, 1.4, -1.56],
    [-0.32, 1.22, -2.44],
  ],
  window: [
    [-1.42, 1.64, -1.35],
    [0.25, 1.86, -1.62],
    [0.77, 1.83, -5.44],
  ],
  print: [
    [0.84, 1.65, -1.64],
    [1.62, 1.78, -1.96],
    [1.7, 1.25, -2.74],
  ],
  monitor: [
    [-5.22, 1.34, -0.77],
    [-6.23, 1.65, -0.19],
    [-7.31, 1.63, 0.15],
  ],
  records: [
    [-5.62, 1.42, -1.3],
    [-6.65, 1.71, -1.86],
    [-6.62, 1.53, -2.76],
  ],
  file: [
    [-5.65, 1.49, 1.53],
    [-6.46, 1.05, 1.92],
    [-6.62, 0.92, 2.76],
  ],
  bed: [
    [1.82, 1.46, -0.02],
    [2.28, 1.14, -0.49],
    [3.32, 0.56, -1.16],
  ],
  watch: [
    [-1.51, 2.83, -1.29],
    [-1.85, 2.82, -1.57],
    [-1.73, 0.91, -2.72],
  ],
  room: [
    [2.48, 2.17, 1.69],
    [1.36, 1.58, 0.36],
    [-1.35, 1.4, -2.53],
  ],
  link: [
    [7.09, 1.4, 1.04],
    [8.02, 1.55, 1.59],
    [9.32, 1.56, 1.9],
  ],
  map: [
    [7.21, 1.23, 0.68],
    [7.92, 1.54, 0.21],
    [9.31, 1.53, 0],
  ],
  cross: [
    [0.96, 1.5, 1.86],
    [0.96, 1.62, 4.59],
    [1, 1.44, 6.8],
  ],
  return: [
    [0.95, 1.63, 4.62],
    [1.22, 1.61, 5.27],
    [0.98, 1.47, 2.85],
  ],
}
const montage = {
  backlog: ['phone', 'watch', 'print'],
  jam: ['print', 'bed'],
  falseSign: ['watch'],
  sign: ['print'],
  order: ['records'],
  returned: ['link'],
  callback: ['radio'],
  route: ['map'],
  cover: ['lock'],
  hello: ['phone'],
  roster: ['watch'],
  test: ['radio', 'phone'],
  install: ['link', 'phone', 'receiver'],
  silence: ['print'],
  jobs: ['radio'],
  reply: ['radio', 'window'],
  folder: ['print'],
  handle: ['entrance', 'lock', 'phone', 'window'],
  play1: ['phone'],
  overtime: ['phone', 'watch', 'receiver'],
  plate: ['file'],
  drawing: ['file'],
  play2: ['link', 'radio', 'room'],
  august: ['link', 'radio'],
  reconnect: ['print', 'radio'],
  pending: ['watch', 'radio'],
  boss: ['phone', 'room'],
  tomorrow: ['monitor'],
  roll: ['print'],
  play3: ['room', 'bed'],
  loop: ['bed', 'receiver'],
  friend: ['receiver', 'bed', 'phone', 'room'],
  emergency: ['radio', 'window'],
  internal: ['phone', 'radio'],
  manual: ['file', 'lock', 'radio'],
  other: ['link', 'radio'],
  memory: ['watch', 'phone'],
  cancel: ['watch', 'radio'],
  mute: ['radio', 'room', 'phone'],
  report: ['watch'],
  timeline: ['print', 'watch'],
  buffer: ['link'],
  audio: ['watch', 'receiver'],
  gain: ['monitor', 'radio', 'window', 'room'],
  finalLink: ['link', 'radio'],
  locate: ['phone', 'entrance'],
  review: ['watch'],
  decision: ['radio'],
  confirm: ['map'],
  local: ['lock'],
  remote: ['entrance', 'lock'],
}

function windshield(scene) {
  const rig = new T.Group()
  scene.add(rig)
  rig.visible = false
  const rubber = new T.MeshBasicMaterial({ color: 0x090f13 })
  const rim = new T.MeshBasicMaterial({ color: 0x34404a })
  function bar(p, x, y, z, w, h, d, m = rubber) {
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), m)
    b.position.set(x, y, z)
    p.add(b)
    return b
  }
  bar(rig, 0, -0.415, -0.63, 2.2, 0.23, 0.26)
  bar(rig, 0, -0.303, -0.65, 2.2, 0.012, 0.09, rim)
  const pane = scene.getObjectByName('rainGlass').clone()
  pane.name = 'windshield'
  pane.material = pane.material.clone()
  pane.material.uniforms.reflection =
    scene.getObjectByName('rainGlass').material.uniforms.reflection
  pane.material.uniforms.sweep = { value: 0 }
  pane.material.fragmentShader =
    'uniform float sweep;\n' +
    pane.material.fragmentShader.replace(
      'gl_FragColor=vec4(reflected+',
      'vec2 localPane=(v-.5)*vec2(2.673,1.213); localPane.x-=localPane.x<-.22?-.655:.215; localPane.y+=.35; float a=atan(localPane.x,localPane.y); float cleared=step(.16,length(localPane))*step(length(localPane),.72)*smoothstep(-.24,.0,a)*smoothstep(-1.48,-1.32,-a); float wetness=1.-cleared*exp(-abs(a+sweep)*1.9); mask*=wetness; rim*=wetness; line*=wetness; gl_FragColor=vec4(reflected*.15+',
    )
  pane.position.set(0, 0, -0.78)
  pane.scale.set(0.55, 0.74, 1)
  rig.add(pane)
  const arms = []
  for (const side of [-1, 1]) {
    const pivot = new T.Group()
    rig.add(pivot)
    pivot.position.set(side * 0.435 - 0.22, -0.35, -0.797)
    arms.push(pivot)
    bar(pivot, 0, 0.207, 0, 0.019, 0.418, 0.016)
    bar(pivot, -0.008, 0.215, 0.009, 0.004, 0.364, 0.002, rim)
    bar(pivot, 0, 0.414, 0, 0.039, 0.058, 0.027)
    bar(pivot, 0, 0.435, -0.035, 0.015, 0.535, 0.014)
    for (const f of [-1, 1])
      bar(pivot, 0, 0.414 + 0.095 * f, -0.018, 0.013, 0.19, 0.014).rotation.x = -f * 0.18
  }
  return (active, camera, t) => {
    rig.visible = active
    if (!active) return
    rig.position.copy(camera.position)
    rig.quaternion.copy(camera.quaternion)
    const phase = Math.min(1, (t % 2.85) / 2.23)
    pane.material.uniforms.time.value = t
    pane.material.uniforms.sweep.value = -1.42 + 1.66 * Math.sin(Math.PI * phase) ** 2
    for (const arm of arms) arm.rotation.z = pane.material.uniforms.sweep.value
  }
}

export function director(scene, camera, world, state) {
  const wind = windshield(scene)
  const point = new T.Vector3(),
    end = new T.Vector3()
  let shot,
    time = 0,
    closing = false
  function select(name) {
    if (name === shot) return
    time = 0
    shot = name
    closing = false
    document.body.classList.toggle('cinema', !!shot)
    if (!shot) wind(false)
  }
  function cue(event, id, index) {
    if (event === 'intro')
      return select({ 8: 'hill', 9: 'arrival', 10: 'window', 12: 'entrance' }[id] || 'lock')
    if (event === 'leave') return select('cross')
    const list = montage[event]
    const hold = ['backlog', 'friend', 'mute', 'overtime', 'play2', 'august'].includes(event)
      ? 2
      : 1
    select(list?.[Math.floor(index / hold) % list.length])
  }
  function update(dt) {
    if (!shot) return
    time += dt
    if (shot === 'cross' && time >= 2.55) select('return')
    const [a, b, c] = shots[shot]
    const drive = shot === 'hill',
      exit = shot === 'cross'
    const t = exit
      ? T.MathUtils.smoothstep(time, 0.38, 2.53)
      : 1 - Math.exp(-time * (drive ? 0.23 : 0.29))
    camera.position.fromArray(a).lerp(end.fromArray(b), t)
    if (drive || exit) camera.position.y += Math.sin(time * 8) * 0.009
    camera.lookAt(point.fromArray(c))
    wind(drive, camera, time)
    if (shot === 'entrance' && state.step === 'hello') {
      world.landing.visible = true
      world.door.rotation.y = 1.36 - 0.04 * Math.sin(time)
    }
    if (shot === 'lock' && state.step === 'hello') {
      if (time < 1.13) world.landing.visible = true
      world.door.rotation.y = 1.36 * (1 - T.MathUtils.smoothstep(time, 0, 1.13))
      if (!closing && time >= 1.13) {
        closing = true
        machine('door')
        bell()
      }
    }
    if (shot === 'cross' || shot === 'return') world.landing.visible = true
    if (shot === 'cross') world.door.rotation.y = 1.53 * T.MathUtils.smoothstep(time, 0, 0.78)
    if (shot === 'return' && state.ending === 'Unanswered') {
      world.door.rotation.y = 1.53 * (1 - T.MathUtils.smoothstep(time, 0.08, 1.3))
      if (!closing && time >= 1.3) {
        closing = true
        machine('door')
      }
    }
  }
  return { cue, update, stop: () => select(null) }
}
