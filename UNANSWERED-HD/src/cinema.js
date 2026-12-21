import * as T from 'three'
import { machine, bell, latch } from './audio.js'

// Гласът отвътре започва при обратния кадър, след прекрачването на прага.
export const thresholdTime = 2.55

// Positions and sight lines in station coordinates, in metres. Cuts follow the
// dialogue cue so changing a recording's duration doesn't desynchronise the edit.
const shots = {
  archive: [[-4.65,1.62,-.8],[-5.48,1.4,-.54],[-7.4,1.13,.12]],
  service: [[5.86,1.64,.96],[6.63,1.48,.67],[8.65,1.22,-.28]],
  overhead: [[-.75,2.38,-2.39],[-.81,2.32,-2.51],[-.86,.8,-2.75]],
  hill: [
    [-1.4, 1.93, -4.06],
    [-.28, 2.08, -5.42],
    [-.68, .47, -10.5],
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
    [-2.15, 1.35, -1.65],
    [-2.65, 1.19, -1.96],
    [-2.62,.92,-2.62],
  ],
  receiver: [
    [-3.39,1.26,-1.96],
    [-3.18,1.13,-2.16],
    [-2.84,.85,-2.52],
  ],
  radio: [
    [0.35, 1.52, -1.36],
    [-0.36, 1.4, -1.56],
    [-.42,.85,-2.51],
  ],
  meter: [[-.16,1.08,-1.92],[-.31,.93,-2.14],[-.36,.88,-2.47]],
  handset: [[-2.44,1.13,-2.08],[-2.63,.98,-2.13],[-2.85,.88,-2.56]],
  ticket: [[2.52,1.51,-.47],[2.97,1.16,-.77],[3.3,.51,-1.11]],
  controller: [[.35,1.39,2.52],[.75,1.19,2.73],[1.03,1.04,3.21]],
  window: [
    [-1.42, 1.64, -1.35],
    [0.25, 1.86, -1.62],
    [0.77, 1.83, -5.44],
  ],
  print: [
    [0.84, 1.65, -1.64],
    [1.62, 1.78, -1.96],
    [1.69,.95,-2.68],
  ],
  monitor: [
    [-5.22, 1.34, -0.77],
    [-6.23, 1.65, -0.19],
    [-7.51,1.05,0],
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
    [-1.51, 2.29, -1.29],
    [-1.85, 2.19, -1.57],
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
  test: ['meter', 'radio'],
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
  play2: ['service','link', 'radio', 'room'],
  august: ['link', 'radio'],
  reconnect: ['print', 'radio'],
  pending: ['watch', 'radio'],
  boss: ['phone', 'room'],
  tomorrow: ['monitor'],
  roll: ['print'],
  play3: ['room', 'bed'],
  loop: ['ticket', 'receiver'],
  friend: ['receiver', 'bed', 'phone', 'room'],
  emergency: ['radio', 'window'],
  internal: ['phone', 'radio'],
  manual: ['file', 'lock', 'radio'],
  other: ['link', 'radio','overhead'],
  memory: ['watch', 'phone'],
  cancel: ['watch', 'radio'],
  mute: ['radio', 'room', 'phone'],
  report: ['watch'],
  timeline: ['print', 'watch'],
  buffer: ['link'],
  audio: ['overhead', 'receiver'],
  gain: ['monitor', 'radio', 'window', 'room'],
  finalLink: ['link', 'radio'],
  locate: ['phone', 'entrance'],
  review: ['watch'],
  decision: ['radio'],
  confirm: ['map'],
  local: ['controller'],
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
  // Windscreen pillars and a dim instrument strip, fixed to the driver's seat.
  for (const sign of [-1,1]) {
    bar(rig,sign*.77,0,-.75,.065,1.28,.07).rotation.z = sign*.27
    bar(rig,sign*.73,0,-.745,.012,1.28,.07,rim).rotation.z = sign*.27
  }
  bar(rig,0,.423,-.71,2,.096,.06)
  const dash = new T.MeshBasicMaterial({color:0xe49947})
  for (let i=0;i<13;i++)
    bar(rig,-.31+.019*i,-.308,-.59,.004,i%3 ? .012 : .022,.005,dash)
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
  const beam = new T.SpotLight(0xffdf9f,0,12,.54,.75)
  scene.add(beam,beam.target)
  let path, target, previous, eventName, edit
  const side = new T.Vector3()
  function lens(fov,focus) {
    camera.fov = fov
    camera.userData.focus = focus
    camera.updateProjectionMatrix()
  }
  const point = new T.Vector3()
  let shot,
    time = 0,
    closing = false
  function select(name) {
    if (name === shot) return
    if (name && shot && time < .75 && eventName !== 'intro' && name !== 'return') return
    previous = shot
    edit?.cancel()
    if (name) {
      const [a,b,c] = shots[name].map(v=>new T.Vector3(...v))
      // Arc sideways around the sightline. Never swing off the exit threshold.
      side.subVectors(c,a).cross(camera.up).normalize()
      const bend = name === 'cross' ? 0 : Math.min(.25,a.distanceTo(b)*.18)
      path = new T.CatmullRomCurve3([a,a.clone().lerp(b,.31).addScaledVector(side,bend),
        a.clone().lerp(b,.7).addScaledVector(side,bend*.72),b])
      target = c
      const canvas = document.getElementById('world')
      // Closely matched views cut directly. A change of room dips to black.
      if (['service','archive','overhead'].includes(name))
        edit = canvas.animate([{opacity:.06},{opacity:1}],400)
      else if (previous && ['window','radio'].includes(name))
        edit = canvas.animate([{filter:'blur(6px)',transform:'scale(1.09) translateX(3%)'},{filter:'blur(0)',transform:'none'}],170)
    } else {
      beam.intensity = 0
      lens(camera.userData.baseFov || 64,0)
    }
    time = 0
    shot = name
    closing = false
    document.body.classList.toggle('cinema', !!shot)
    if (!shot) wind(false)
  }
  function cue(event, id, index) {
    eventName = event
    if (event === 'intro')
      return select({ 8: 'hill', 9: 'arrival', 10: 'window', 12: 'entrance' }[id] || 'lock')
    if (event === 'leave') return select('cross')
    if (event === 'friend' && id === 159) return select('handset')
    if (event === 'manual' && (id === 203 || id === 205)) return select('controller')
    if (event === 'mute' && id === 240) return select('meter')
    const list = montage[event]
    const hold = ['backlog', 'friend', 'mute', 'overtime', 'play2', 'august'].includes(event)
      ? 2
      : 1
    select(list?.[Math.floor(index / hold) % list.length])
  }
  function update(dt) {
    if (!shot) return
    time += dt
    if (shot === 'cross' && time >= thresholdTime) select('return')

    const drive = shot === 'hill',
      exit = shot === 'cross'
    const t = exit
      ? T.MathUtils.smoothstep(time, 0.38, 2.53)
      : 1 - Math.exp(-time * (drive ? 0.23 : 0.29))
    const u = T.MathUtils.smoothstep(t,0,1)
    path.getPointAt(u,camera.position)
    const motion = +document.getElementById('motion').value/100
    camera.position.x += motion*.006*Math.sin(time*2.7)
    camera.position.y += motion*.004*Math.sin(time*4.3)
    const wide = ['room','hill','service','archive','cross','return'].includes(shot)
    point.copy(target).addScaledVector(side,(u-.5)*.11)
    point.y += .035*(1-u)
    if (shot==='lock') point.x += Math.sin(world.door.rotation.y)*.19
    if (shot==='meter') point.x -= .055*Math.sin(world.meter.rotation.z)
    const distance = camera.position.distanceTo(point)
    lens((wide ? 69 : 54) - (wide ? 5 : 8)*u, distance+.65*(1-T.MathUtils.smoothstep(time,0,1.2)))
    beam.intensity = drive || shot==='arrival' ? 85 : 0
    beam.position.copy(camera.position)
    beam.target.position.copy(target)
    beam.target.position.x += 2.4*Math.sin(time*.72)
    beam.target.position.y = .55
    if (drive || exit) camera.position.y += motion*Math.sin(time * 8) * 0.009
    camera.lookAt(point)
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
        bell()
        latch()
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
  function stop() {
    if (eventName === 'intro') {
      world.door.rotation.y = 0
      world.landing.visible = false
    }
    select(null)
  }
  return { cue, update, stop }
}
