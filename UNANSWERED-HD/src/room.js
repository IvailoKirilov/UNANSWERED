import { telephone } from './operator.js'
import { partitions } from './partitions.js'
import { wings } from './wings.js'
import { batchFixed, localLighting, indexSurface } from './rendering.js'
import { lettering } from './lettering.js'
import { weather } from './weather.js'
import { workshop } from './workshop.js'
import { setDressing } from './dressing.js'
import { editor } from './editor.js'
import { instruments } from './instruments.js'
import { finish, soften, background, lighting } from './hd.js'
import * as T from 'three'
import {
  display, tapeStamp,
  ringing,
  lampMode,
  litSite,
  edges,
  amps,
  lines,
  radioDisplay,
  towers,
  tape,
} from './game.js'

import { dressStation } from './models.js'
import { MODEL_SPECS } from './scale.js'
import { fittings as details } from './details.js'
export function room(parent, s) {
  // The original wall courses are 3.20 m high. Keep the floor plan and
  // shorten vertical courses to 2.624 m. Equipment has its own mounts.
  const scene = new T.Group()
  scene.scale.y = .82
  parent.add(scene)
  const models = {}
  function footprint(id, x, z) {
    const [w,d] = MODEL_SPECS[id].footprint
    solid(x,z,w/100,d/100)
    return colliders.at(-1)
  }
  const colliders = [],
    panels = {},
    displays = [],
    parts = {}
  const iron = 0x343e3b,
    dark = 0x171d1c,
    trim = 0x717263,
    wood = 0x714832,
    tan = 0xb1a78a,
    red = 0xb2331a
  const cube = new T.BoxGeometry(),
    mats = new Map()
  function group(parent, x, y, z, yaw = 0) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    g.rotation.y = yaw
    return g
  }
  function material(c) {
    if (c.isMaterial) return c
    if (!mats.has(c))
      mats.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: 0.54,
          metalness: c === trim || c === iron ? 0.54 : 0.06,
        }),
      )
    return mats.get(c)
  }
  function box(p, x, y, z, w, h, d, c, id) {
    const m = new T.Mesh(cube, material(c))
    p.add(m)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    if (id) m.userData.id = id
    return m
  }
  function cyl(p, x, y, z, r, h, c, id, front = false) {
    const m = box(p, x, y, z, 1, 1, 1, c, id)
    m.geometry = new T.CylinderGeometry(r, r, h, 48)
    if (front) m.rotation.x = Math.PI / 2
    return m
  }
  function glow(color) {
    return new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(3.4) })
  }
  function texture(w, h, draw) {
    const a = document.createElement('canvas')
    a.width = w
    a.height = h
    draw(a.getContext('2d'), w, h)
    const t = new T.CanvasTexture(a)
    t.colorSpace = T.SRGBColorSpace
    t.magFilter = T.LinearFilter
    return t
  }
  const label = lettering()
  function lamp(p, x, y, z, color, intensity, distance) {
    const light = new T.PointLight(color, intensity, distance, 1.55)
    p.add(light)
    light.position.set(x, y, z)
    return light
  }
  function solid(x, z, w, d) {
    colliders.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2])
  }
  function wire(p, points, r = 0.012, c = dark) {
    const curve = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
    const mesh = new T.Mesh(new T.TubeGeometry(curve, 56, r, 16, false), material(c))
    p.add(mesh)
  }
  function panel(p, id, x, y, z, w, h, c = iron) {
    const g = group(p, x, y, z)
    g.userData.panel = id
    panels[id] = g
    g.userData.distance = Math.max(h * 1.12, w * 0.94)
    soften(box(g, 0, 0, -0.11, w, h, 0.22, c === iron ? gunmetal : c), 0.02)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        cyl(g, a * (w / 2 - 0.035), b * (h / 2 - 0.035), 0.005, 0.012, 0.014, trim, null, true)
    return g
  }
  function button(g, x, y, w, str, id, c = dark) {
    const b = group(g, x, y, 0.025)
    parts[id] = b
    b.userData.id = id
    soften(box(b, 0, 0, 0, w, 0.095, 0.055, c), 0.009)
    label(b, 0, 0, 0.0279, w * 0.94, 0.065, str, c === red ? '#8f2d18' : '#18201d')
    return b
  }
  function screen(p, x, y, z, w, h, read, color = '#9fffe0') {
    const map = texture(512, Math.round((512 * h) / w), () => {})
    const m = box(
      p,
      x,
      y,
      z,
      w,
      h,
      0.02,
      new T.MeshBasicMaterial({ map, color: new T.Color(1.7, 1.7, 1.7) }),
    )
    const c = map.image.getContext('2d'),
      H = map.image.height
    let prev
    displays.push((t) => {
      const a = read(t)
      if (prev === a) return
      prev = a
      map.needsUpdate = true
      const bg = c.createRadialGradient(246, H * 0.48, 0, 246, H * 0.48, 286)
      bg.addColorStop(0, H > 260 ? '#176357' : '#22312a')
      bg.addColorStop(1, '#020a0a')
      c.fillStyle = bg
      c.fillRect(0, 0, 512, H)
      c.fillStyle = color
      if (H > 260 && p.userData.panel !== 'terminal') {
        c.fillStyle = '#beffea19'
        c.beginPath()
        c.moveTo(20, 23)
        c.lineTo(299, 18)
        c.lineTo(15, 107)
        c.fill()
        c.strokeStyle = '#7affa942'
        c.lineWidth = 2
        c.strokeRect(32, 34, 447, H - 68)
        c.fillStyle = '#acfada'
        c.font = '16px monospace'
        c.textAlign = 'left'
        c.fillText('SP     /     СИНХРОН   ▂▃▅▆', 48, H - 51)
        for (let i = 0; i < 2200; i++) c.fillRect(Math.random() * 512, Math.random() * H, 1, 0.28)
      }
      c.fillStyle = color
      c.shadowColor = color
      c.shadowBlur = 10
      c.textAlign = 'center'
      const rows = a.split('|')
      c.font = 'bold ' + Math.min((H * 0.55) / rows.length, 58) + 'px monospace'
      rows.forEach((v, i) => c.fillText(v, 256, (H * (i + 0.64)) / rows.length, 470))
      c.shadowBlur = 0
      c.fillStyle = '#00121055'
      for (let i = 0; i < H; i += 5) c.fillRect(0, i, 512, 2)
    })
    if (h > 0.4) {
      // A convex glass face with a clipped, rounded perimeter.
      const surface = new T.PlaneGeometry(1, 1, 16, 12)
      const pos = surface.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) * 2,
          v = pos.getY(i) * 2
        pos.setXYZ(
          i,
          u * 0.5 * (1 - 0.056 * v ** 6),
          v * 0.5 * (1 - 0.062 * u ** 6),
          0.5 + 1.6 * (1 - u * u) * (1 - v * v),
        )
      }
      surface.computeVertexNormals()
      m.geometry = surface
    }
    if (h > 0.4) {
      m.material = new T.MeshPhysicalMaterial({
        color: 0x11151a,
        emissiveMap: map,
        emissive: 0xffffff,
        emissiveIntensity: 2,
        roughness: 0.17,
        specularIntensity: 0.17,
        clearcoat: 0.16,
        clearcoatRoughness: 0.26,
      })
    }
    return m
  }
  const plaster = finish('wall', 0xc8bdab, [1.73, 1.04], 0.87)
  const pine = finish('oak', 0xfae6d7, [1.4, 1], 0.46)
  const gunmetal = finish('steel', 0xb6b8a8, [1, 1], 0.64, 0.31, 0.72)
  const green = finish('steel', 0x92b5a8, [1, 1], 0.67, 0.2, 0.76)
  const wainscot = finish('oak', 0x67807a, [0.22, 1.15], 0.62, 0.02, 0.72)
  const floor = finish('floor', 0xd3beaa, [2, 2], 0.74, 0, 0.68)
  box(scene, 0, -0.061, 0, 8, 0.12, 7, floor)
  box(scene, 0, 3.26, 0, 8, 0.12, 7, iron)
  const walls = [
    group(scene, 0, 0, -3.5),
    group(scene, 9.6, 0, 0, -Math.PI / 2),
    group(scene, 0, 0, 3.5, Math.PI),
    group(scene, -9.6, 0, 0, Math.PI / 2),
  ]
  const [N, E, S, W] = walls
  const plaque = group(N, -0.5, 2.935, -0.145, Math.PI)
  soften(box(plaque, 0, 0, 0, 3.54, 0.37, 0.056, green), 0.011)
  label(plaque, 0, 0, 0.03, 3.4, 0.31, 'СЕВЕР   •   СВЪРЗОЧНА СТАНЦИЯ № 4', '#134a47', '#fff2cc')
  walls.forEach((p, i) => {
    const w = i % 2 ? 7 : 8
    if (p === S) {
      box(p, -2.81, 1.6, -0.06, 2.38, 3.2, 0.12, plaster)
      box(p, 1.82, 1.6, -0.06, 4.36, 3.2, 0.12, plaster)
      box(p, -0.99, 2.82, -0.06, 1.26, 0.76, 0.12, plaster)
    } else if (i) box(p, 0, 1.6, -0.06, w, 3.2, 0.12, plaster)
    else {
      box(p, 0, 0.54, -0.06, 8, 1.08, 0.12, plaster)
      box(p, 0, 2.95, -0.06, 8, 0.5, 0.12, plaster)
      for (const a of [-1, 1]) box(p, a * 3.2, 1.89, -0.06, 1.6, 1.62, 0.12, plaster)
    }
    for (let j = 0; j < w * 4; j++)
      if (p !== S || j < 9 || j > 14)
        box(p, -w / 2 + j * 0.25 + 0.125, 0.51, 0.025, 0.244, 1.02, 0.06, wainscot)
    for (const y of [0.08, 1.03, 3.09]) {
      if (p === S && y < 2) {
        box(p, -2.81, y, 0.07, 2.38, 0.09, 0.11, dark)
        box(p, 1.82, y, 0.07, 4.36, 0.09, 0.11, dark)
      } else box(p, 0, y, 0.07, w, 0.09, 0.11, dark)
    }
    for (let j = 0; j < 3; j++) box(p, 0, 2.84 + j * 0.05, 0.06, w, 0.026, 0.03, iron)
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) box(p, x, 1.6, 0.09, 0.14, 3.2, 0.16, pine)
  })
  // Silhouettes outside the window
  const runoff = background(N)
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) box(N, x, 1.88, 0.04, 0.08, 1.7, 0.15, pine)
  for (const y of [1.08, 2.22, 2.69]) box(N, 0, y, 0.04, 4.9, 0.065, 0.16, iron)
  const updateWeather = weather(scene, N)
  for (let i = 0; i < 6; i++) box(scene, 0, 3.13, i * 1.18 - 3, 8, 0.16, 0.13, pine)
  for (const x of [-1.95, 1.95]) {
    box(scene, x, 2.98, 0, 1.55, 0.09, 0.28, dark)
    for (const z of [-0.08, 0.08]) box(scene, x, 2.92, z, 1.35, 0.04, 0.045, glow(0xc9f0e2))
  }
  const overhead = lamp(scene, 0, 2.82, -0.1, 0xc5eee7, 9, 7)
  scene.add(new T.HemisphereLight(0xc2dcf6, 0x976f58, 0.218))
  lamp(N, 0, 2, 0.32, 0x74cfff, 0.54, 4)
  lamp(N, -0.66, 1.897, 1.985, 0xffce97, 1.54, 2.52)
  lamp(W, -2.16, 2.23, 1.142, 0x9ac4d3, 1.62, 2.83)
  lamp(E, 1.88, 2.256, 1.025, 0xffbe88, 1.37, 2.87)
  const spill = lamp(S,-1,1.25,-.25,0xffddb5,0,4)
  const alarm = lamp(S, -0.95, 2.32, 0.44, 0xff3816, 2, 4)
  // Desk and cabinet
  footprint('desk', 0, -2.82)
  const desktop = finish('oak', 0xe0b68b, [2.4, 0.51], 0.36, 0.085, 0.5)
  soften(box(N, 0, 0.901, 0.625, 6.01, 0.021, 1.128, desktop), 0.008)
  lamp(N, -1.905, 1.52, 0.615, 0xff9834, 0.282, 1.1)
  const { furnishings, receiver, television, timepiece, fittings, bake } = workshop({
    group,
    label,
    texture,
  })
  const drawer = furnishings({ N, E, S, W, group, solid, models })
  soften(box(drawer, 0, 0.066, 0.029, 0.251, 0.063, 0.01, trim), 0.004)
  label(drawer, 0, 0.066, 0.035, 0.224, 0.046, 'ВИКТОР', '#d2bc93', '#302417')
  for (const x of [-0.118, 0.118]) cyl(drawer, x, 0.066, 0.036, 0.004, 0.004, iron, null, true)
  const folder = group(drawer, -0.17, -0.068, -0.267, 0.074)
  box(folder, 0, 0, 0, 0.394, 0.012, 0.33, 0x927453)
  for (let i = 0; i < 5; i++)
    box(folder, 0, 0.008 + i * 0.002, 0, 0.36, 0.002, 0.296, 0xcab994).rotation.y = 0.013 * i
  label(
    folder,
    0,
    0.019,
    -0.044,
    0.304,
    0.06,
    'СЕВЕР  /  СМЯНА 04',
    '#e1c897',
    '#453525',
  ).rotation.x = -Math.PI / 2
  for (let j = 0; j < 6; j++)
    box(folder, 0, 0.019, 0.012 + j * 0.013, 0.284, 0.001, 0.002, 0x896e55)
  for (let j = 0; j < 3; j++) {
    const pencil = group(drawer, 0.25 + 0.032 * j, -0.063, -0.255, 0.12)
    cyl(pencil, 0, 0, 0, 0.011, 0.293, j === 2 ? 0x364437 : 0xb67728, null, true)
    cyl(pencil, 0, 0, 0.135, 0.012, 0.016, trim, null, true)
  }
  function cassette(p, x, y, z, n) {
    const g = group(p, x, y, z)
    g.userData.id = 'vhs' + n
    soften(box(g, 0, 0, 0, 0.37, 0.075, 0.22, dark), 0.008)
    for (const a of [-1, 1]) cyl(g, a * 0.118, 0.04, 0, 0.044, 0.008, trim)
    label(
      g,
      0,
      0,
      0.1105,
      0.32,
      0.052,
      ['', '26.10.88 / СМЯНА', '22.08.88', '23:47'][n],
      '#e1c897',
      '#251913',
    )
    label(
      g,
      0,
      0.038,
      0,
      0.17,
      0.088,
      ['', '26 ОКТ', '22.08.88', '23:47'][n],
      '#e1c897',
      '#251913',
    ).rotation.x = -Math.PI / 2
    return g
  }
  const first = cassette(drawer, 0, -0.037, -0.29, 1)
  // Desk lamp, paperwork and clutter
  lamp(N, -1.97, 1.405, 0.695, 0xff993b, 0.82, 2.7)
  const sheet = group(N, -2.14, 0.9235, 0.877, 0.16)
  sheet.scale.setScalar(.6)
  sheet.userData.id = 'paper'
  soften(box(sheet, 0, 0, 0, 0.42, 0.015, 0.52, tan), 0.005)
  // Rolled enamel rim, hollow interior and dark coffee surface.
  const enamel = new T.MeshPhysicalMaterial({ color: 0xe9d9b8, roughness: 0.26, clearcoat: 0.6 })
  const mug = new T.Mesh(
    new T.LatheGeometry(
      [
        [0, 0],
        [0.072, 0],
        [0.08, 0.005],
        [0.085, 0.019],
        [0.089, 0.21],
        [0.091, 0.216],
        [0.09, 0.22],
        [0.087, 0.222],
        [0.082, 0.22],
        [0.081, 0.21],
        [0.075, 0.03],
        [0, 0.03],
      ].map((p) => new T.Vector2(...p)),
      64,
    ),
    enamel,
  )
  const cup = group(N,-1.23,.912,.98)
  cup.scale.set(.5,.55,.5)
  models.mug = cup
  cup.add(mug)
  mug.position.set(0,0,0)
  cyl(
    cup,
    0, .2, 0,
    0.081,
    0.005,
    new T.MeshStandardMaterial({ color: 0x1a0804, roughness: 0.12 }),
  )
  wire(
    cup,
    [
      [-1.154, 1.091, 0.98],
      [-1.09, 1.087, 0.98],
      [-1.078, 1.034, 0.98],
      [-1.101, 0.996, 0.98],
      [-1.154, 0.974, 0.98],
    ].map(([x,y,z]) => [x+1.23,y-.913,z-.98]),
    0.012,
    enamel,
  )
  const directory = group(N, -0.687, 2.062, 0.178)
  directory.userData.id = 'directory'
  soften(box(directory, 0, 0, 0, 1.54, 0.32, 0.045, iron), 0.012)
  label(directory, 0, 0.099, 0.023, 1.44, 0.084, 'ПОСТ   /   СЕВЕР', '#873e20', '#ffdfae')
  ;['01', '02', '03', '04 ЦЕНТЪР', '05', '06 ВХОД'].forEach((word, i) => {
    label(
      directory,
      ((i % 3) - 1) * 0.48,
      i < 3 ? 0.005 : -0.092,
      0.023,
      0.47,
      0.088,
      word,
      '#decc9a',
      '#251c16',
    )
  })
  const radio = group(N, -0.44, 1.012, 1.02)
  radio.scale.set(.30,.30,.30)
  panels.radio = radio
  radio.userData = { panel: 'radio', distance: 1.425 }
  const { knob: mark, needle, meter } = receiver(radio)
  soften(box(radio, 0, -0.254, -0.349, 1.285, 0.153, 0.699, green))
  soften(box(radio, 0.273, 0.408, -0.169, 0.651, 0.152, 0.334, dark))
  screen(radio, 0.273, 0.408, 0.011, 0.582, 0.119, () => radioDisplay(s), '#ffbd69')
  button(radio, -0.449, -0.25, 0.25, 'СЛУШАЙ', 'listen')
  button(radio, 0.092, -0.25, 0.253, 'ПОВИКАЙ', 'file')
  button(radio, 0.422, -0.25, 0.243, 'ПРЕДАЙ', 'send', red)
  label(radio, -0.175, -0.25, 0.001, 0.217, 0.063, 'НАСТРОЙ ↑', '#29271f', '#fff0ad', 'tune')
  // Combined wall terminal and private line. The handset is a physical target.
  const console04 = panel(N, 'terminal', -2.62, 1.191, 0.51, 1.15, 0.84, green)
  console04.scale.set(.45,.6,.51)
  label(console04, 0.107, 0.346, 0.004, 0.75, 0.062, '04    /    ТЕРМИНАЛ')
  soften(box(console04, 0.117, 0.035, 0.026, 0.81, 0.51, 0.06, gunmetal), 0.024)
  screen(console04, 0.117, 0.037, 0.06, 0.747, 0.394, () => display(s))
  button(console04, -0.17, -0.292, 0.235, 'ПРОВЕРИ', 'verify')
  button(console04, 0.106, -0.292, 0.22, 'ЗАПИС', 'submit')
  button(console04, 0.38, -0.292, 0.22, 'ИЗТРИЙ', 'erase', red)
  const updatePhone = telephone(console04, { box, cyl, group, label, glow })
  const overtime = group(N, -1.65, 0.919, 0.56)
  overtime.scale.setScalar(.64)
  for (let i = 0; i < 8; i++) {
    box(overtime, 0.025 * Math.sin(i), i * 0.011, 0, 0.34, 0.01, 0.41, tan).rotation.y =
      0.3 * Math.sin(i * 4)
  }
  label(overtime, 0, 0.084, 0.03, 0.282, 0.076, 'ПРОСРОЧЕНО  /  06', '#eddfc2', '#752918').rotation.x =
    -Math.PI / 2
  // Television
  const tv = group(N, 1.63, 0.914, 0.662, -0.17)
  tv.scale.setScalar(0.735)
  tv.userData.id = 'tv'
  television(tv)
  const crt = screen(tv, -0.14, 0.774, 0.369, 0.824, 0.635, (t) =>
    s.ending
      ? s.ending === 'Answered'
        ? 'ПРИЕТО'
        : 'AV 1|НЯМА СИГНАЛ'
      : s.step === 'roll'
        ? '18.11.88|OP.04'
        : s.past
          ? tapeStamp(s).replace('  ','|')
          : tape(s)
            ? '▶  ПУСК|КАСЕТА 0' + tape(s)
            : s.stage >= 8
              ? 'OP.04|18.11.88'
              : 'AV 1|НЯМА СИГНАЛ',
  )
  soften(box(tv, 0, 0.1, 0, 1.22, 0.19, 0.8, gunmetal), 0.021)
  box(tv, -0.11, 0.1, 0.414, 0.71, 0.085, 0.03, dark)
  label(tv, 0.39, 0.1, 0.4005, 0.2, 0.07, '▶ VHS')
  const inserted = box(tv, -0.11, 0.1, 0.51, 0.55, 0.065, 0.27, dark)
  lamp(tv, -0.1, 0.68, 0.59, 0x51ffd0, 0.42, 2.5)

  const bus = panel(W, 'bus', -0.55, 1.53, 0.32, 1.6, 1.06, green)
  label(bus, 0, 0.4, 0.0007, 1.18, 0.104, '04    /    ПРЕДПАЗИТЕЛИ')
  const switches = []
  for (let i = 0; i < 5; i++) {
    const n = [4, 2, 0, 1, 3][i],
      x = (i - 2) * 0.28
    label(bus, x, 0.23, 0.0007, 0.23, 0.077, lines[n] + ' ' + amps[n] + 'A')
    soften(box(bus, x, 0.028, 0.024, 0.15, 0.25, 0.04, dark, 'line' + n), 0.012)
    switches[n] = soften(box(bus, x, 0, 0.09, 0.124, 0.092, 0.113, tan, 'line' + n), 0.017)
  }
  cyl(bus, -0.52, -0.316, 0.04, 0.096, 0.08, dark, 'socket', true)
  const fuseIn = cyl(bus, -0.52, -0.316, 0.092, 0.066, 0.049, tan, 'socket', true)
  label(bus, -0.29, -0.32, 0.006, 0.2, 0.08, 'ПРЕДПАЗИТЕЛ')
  button(bus, 0.48, -0.32, 0.32, 'ПРОБА', 'test', red)
  screen(bus, 0.064, -0.324, 0.018, 0.34, 0.1, () =>
    s.past === 1 || !s.stage
      ? 'ПРОБА'
      : (s.restored || s.stage >= 3) && (s.stage !== 10 || s.boost)
        ? 'ВРЪЗКА'
        : s.test
          ? s.sequence.reduce((a, i) => a + amps[i], 0) + ' A'
          : 'ПРЕКЪСНАТО',
  )
  for (let i = 0; i < 5; i++)
    wire(
      W,
      [
        [-1 + i * 0.17, 1.1, 0.16],
        [-1 + i * 0.17, 0.73, 0.16],
        [-1 + i * 0.17, 0.2, 0.16],
      ],
      0.039,
      iron,
    )
  const map = panel(E, 'map', 0, 1.55, 0.29, 1.86, 1.32, pine)
  const routeLabel = label(map, 0, 0.54, 0.0007, 1.43, 0.101, 'СЕВЕР   /   ПЪТ ПО РЕКАТА')
  const coords = [
    [-0.69, 0.06],
    [-0.25, 0.31],
    [0.3, 0.31],
    [-0.25, -0.2],
    [0.3, -0.2],
    [0.69, 0.06],
  ]
  const nodes = []
  const links = [],
    unlit = new T.MeshBasicMaterial({ color: 0xbba16d }),
    lit = glow(0xff8d32)
  for (const [a, b] of edges) {
    const [x, y] = coords[a],
      [u, v] = coords[b]
    const link = box(
      map,
      (x + u) / 2,
      (y + v) / 2,
      0.01,
      Math.hypot(u - x, v - y),
      0.021,
      0.015,
      unlit,
    )
    link.rotation.z = Math.atan2(v - y, u - x)
    links.push({ link, a, b })
  }
  coords.forEach(([x, y], i) => {
    nodes[i] = group(map, x, y, 0.048)
    nodes[i].userData.id = 'node' + i
    nodes[i].cap = cyl(nodes[i], 0, 0, 0, 0.083, 0.086, iron, null, true)
    label(map, x, y - 0.137, 0.019, 0.255, 0.075, towers[i], '#151f1c', '#fce9b9', 'node' + i)
  })
  const signButton = button(map, 0.55, -0.497, 0.38, 'ВРЪЗКА', 'link', red)
  const linkPrint = signButton.children.find((child) => child.userData.print)
  const sign = label(signButton, 0, 0, 0.0279, 0.36, 0.069, 'ПОДПИС', '#8f2d18')
  cyl(map, -0.66, -0.49, 0.045, 0.086, 0.084, trim, 'key', true)
  box(map, -0.66, -0.49, 0.096, 0.018, 0.105, 0.024, dark, 'key')
  const key = group(map, -0.66, -0.49, 0.14)
  key.userData.id = 'door'
  box(key, 0, 0, -0.023, 0.014, 0.057, 0.065, 0xc79942)
  const bow = new T.Mesh(new T.TorusGeometry(0.056, 0.013, 12, 48), material(0xc79942))
  bow.rotation.y = Math.PI / 2
  bow.position.z = 0.054
  key.add(bow)
  const overrideLabel = label(map, -0.275, -0.5, 0.008, 0.45, 0.071, 'СЕРВИЗ')
  const resetLabel = label(
    map,
    -0.275,
    -0.5,
    0.008,
    0.45,
    0.071,
    '← RESET',
    '#182321',
    '#ffd07d',
    'key',
  )
  const contactLabel = label(
    map,
    0,
    0.54,
    0.005,
    1.43,
    0.101,
    'КОНТАКТ  /  СЪСЕДНИ ПОСТОВЕ',
    '#91451f',
    '#fff0bd',
  )
  const clock = panel(W, 'clock', 1.64, 1.65, 0.27, 1.15, 1.38)
  clock.scale.set(.44,.52,.45)
  const { hr, min } = timepiece(clock)
  button(clock, -0.36, -0.484, 0.251, 'ЧАС', 'hour')
  button(clock, -0.056, -0.484, 0.282, 'МИН', 'minute')
  button(clock, 0.316, -0.484, 0.37, 'ОСВОБОДИ', 'release', red)
  // Rear wall
  const door = group(S, -1.62, 0, 0.13)
  door.scale.set(.715,1.089,.8)
  door.position.x = -1.44
  door.userData.id = 'door'
  // Infill the old industrial opening around the narrower S-4 leaf.
  for (const x of [-1.53,-.45]) box(S,x,1.22,-.06,.18,2.44,.12,plaster)
  door.add(key)
  key.position.set(1.122, 0.927, 0.18)
  key.scale.setScalar(0.68)
  for (const x of [-1.5, -.48]) box(S, x, 1.22, 0.033, 0.12, 2.44, 0.19, dark)
  box(S, -0.99, 2.5, 0.041, 1.15, 0.12, 0.19, dark)
  // Reuse the north treeline's instanced foliage and wind shader on the landing.
  const yard = scene.getObjectByName('exterior')
  const landing = group(S, -1, 0, -1.62)
  for (const tree of yard.children)
    if (tree.isInstancedMesh || tree.geometry?.type === 'PlaneGeometry') {
      const copy = tree.clone()
      copy.raycast = () => {}
      landing.add(copy)
    }
  const drops = N.children.find((m) => m.isLineSegments)?.clone()
  if (drops) {
    drops.raycast = () => {}
    landing.add(drops)
  }
  box(S, -1, -0.082, -1.97, 6, 0.16, 4.1, floor)
  box(S, -1, 3.11, -1.95, 6, 0.16, 4.14, pine)
  for (const x of [-3.84, 1.84]) box(S, x, 1.51, -3.78, 0.19, 3.02, 0.19, pine)
  for (const x of [-3.84, -2.47, -1.1, 0.27, 1.84]) {
    cyl(S, x, 0.48, -3.78, 0.035, 0.96, iron)
    cyl(S, x, 0.048, -3.78, 0.078, 0.096, dark)
  }
  for (const y of [0.48, 0.96]) cyl(S, -1, y, -3.78, 0.034, 5.75, iron).rotation.z = Math.PI / 2
  lamp(S, -1.3, 1.89, -1.36, 0x88ccff, 4.2, 4.3)
  soften(box(door, 0.63, 1.12, 0, 1.26, 2.24, 0.095, green), 0.012)
  for (const y of [0.48, 1.43]) soften(box(door, 0.63, y, 0.056, 1, 0.75, 0.033, gunmetal), 0.012)
  label(door, 0.63, 1.61, 0.0731, 0.74, 0.177, 'ИЗХОД  /  S-4')
  soften(box(door, 1.026, 1.02, 0.177, 0.246, 0.041, 0.051, trim), 0.018)
  cyl(door, 1.116, 1.02, 0.131, 0.042, 0.114, trim, null, true)
  const beacon = glow(0xff491b)
  box(S, -1, 2.65, 0.21, 0.53, 0.127, 0.21, beacon)
  const locker = group(S, 1.47, 0, 0.07)
  footprint('locker',-1.47,3.14)
  soften(box(locker, 0, 1.12, 0, 1.18, 2.24, 0.09, iron), 0.012)
  for (const a of [-1, 1]) soften(box(locker, a * 0.56, 1.12, 0.29, 0.07, 2.24, 0.58, green), 0.011)
  for (const y of [0.1, 0.58, 1.14, 1.63, 2.2])
    soften(box(locker, 0, y, 0.29, 1.12, 0.05, 0.57, green), 0.006)
  const lid = group(locker, -0.56, 0, 0.61)
  lid.userData.id = 'locker'
  soften(box(lid, 0.56, 1.12, 0, 1.12, 2.23, 0.06, green), 0.012)
  label(lid, 0.56, 1.68, 0.0306, 0.68, 0.146, 'СКЛАД')
  for (let i = 0; i < 5; i++) box(lid, 0.56, 1.88 + i * 0.051, 0.04, 0.53, 0.023, 0.02, dark)
  wire(
    lid,
    [
      [1, 0.95, 0.111],
      [1, 0.96, 0.177],
      [1, 1.2, 0.177],
      [1, 1.21, 0.111],
    ],
    0.019,
    trim,
  )
  // Stand the cassette on its long edge. The full face is a physical target.
  const second = cassette(locker, 0, 1.275, 0.395, 2)
  second.rotation.x = Math.PI / 2
  const fuse = group(locker, 0, 1.786, 0.39)
  fuse.userData.id = 'fuse'
  cyl(fuse, 0, 0, 0, 0.061, 0.25, tan)
  for (const y of [-0.103, 0.103]) cyl(fuse, 0, y, 0, 0.067, 0.055, trim)
  label(locker, 0, 1.63, 0.578, 0.25, 0.047, 'ПРЕДПАЗИТЕЛ')
  lamp(locker, 0, 1.52, 0.47, 0xffcf88, 0.36, 1.4)
  const archive = panel(S, 'archive', -2.85, 1.22, 0.67, 1.39, 0.86)
  solid(2.85, 3.14, 1.45, 0.75)
  soften(box(S, -2.85, 0.405, 0.36, 1.39, 0.81, 0.63, green), 0.012)
  label(archive, 0, 0.329, 0.007, 1, 0.089, 'КАМЕРА  /  04')
  button(archive, -0.26, 0.158, 0.38, '• SHORT', 'short')
  button(archive, 0.26, 0.158, 0.38, '— LONG', 'long')
  // The cassette stands upright in a shallow tray behind a hinged cover.
  const third = cassette(archive, 0, -0.178, 0.071, 3)
  third.rotation.x = Math.PI / 2
  soften(box(archive, 0, -0.301, 0.082, 0.497, 0.026, 0.164, gunmetal), 0.007)
  for (const x of [-0.224, 0.224])
    soften(box(archive, x, -0.22, 0.074, 0.036, 0.153, 0.148, dark), 0.009)
  const hatch = group(archive, 0, -0.346, 0.188)
  soften(box(hatch, 0, 0.18, 0, 1.21, 0.36, 0.038, green), 0.015)
  soften(box(hatch, 0, 0.283, 0.024, 0.274, 0.048, 0.022, iron), 0.009)
  for (const x of [-0.47, 0.47])
    cyl(archive, x, -0.346, 0.188, 0.028, 0.15, trim).rotation.z = Math.PI / 2
  const coat = group(S, 0.26, 1.74, 0.22)
  coat.userData.id = 'coat'

  // Steel utility pipes and storage
  for (const x of [-2.84, 2.9])
    for (let i = 0; i < 2; i++) cyl(E, x + i * 0.14, 1.6, 0.139, 0.058, 3.2, iron)
  for (const x of [-2.45, 2.25]) {
    soften(box(E, x, 0.56, 0.27, 0.68, 1.12, 0.43, green), 0.012)
    // Each louvre has a recessed opening and a folded lip.
    soften(box(E, x, 0.556, 0.489, 0.586, 0.8, 0.012, dark), 0.005)
    for (let i = 0; i < 15; i++)
      box(E, x, 0.19 + i * 0.052, 0.511, 0.556, 0.01, 0.052, green).rotation.x = 0.55
    for (const sign of [-1, 1])
      for (const y of [0.09, 1.03])
        cyl(E, x + sign * 0.285, y, 0.49, 0.013, 0.013, trim, null, true)
    solid(9.33, x, 0.56, 0.73)
  }
  solid(-9.32, 0.55, 0.6, 1.65)
  solid(-9.32, -1.64, 0.6, 1.2)
  solid(9.32, 0, 0.4, 1.92)
  const updateEditor = editor(s, { N, panel, group, box, cyl, label, button, screen, green })
  const updateRack = instruments(s, { E, panel, cyl, box, button, group, label, texture, green })
  solid(9.32, 1.92, 0.4, 1.57)
  solid(9.32, -1.92, 0.4, 1.57)
  soften(box(E, 0, 2.73, 0.048, 1.29, 0.156, 0.1, iron), 0.008)
  const signs = [
    'МАРШРУТИ   /   06',
    'ВРЕМЕНЕН РЕМОНТ',
    'ПРОБА НА ЛИНИЯТА',
    'НЯМА ПОВИКВАНЕ',
    'ОЩЕ СИ ТУК',
  ].map((str) => label(E, 0, 2.73, 0.1, 1.27, 0.14, str, '#572a21', '#efdab0'))
  soften(box(S, 1.47, 2.53, 0.068, 1.21, 0.15, 0.137, iron), 0.009)
  label(S, 1.47, 2.53, 0.138, 1.19, 0.13, '04   /   СКЛАД')
  const updateSheet = setDressing({
    N,
    E,
    S,
    W,
    scene,
    box,
    cyl,
    wire,
    group,
    texture,
    sheet,
    solid,
    door,
    lid,
    panels,
    radio,
    tv,
    clock,
  })
  const gates = partitions({
    scene,
    group,
    box,
    cyl,
    label,
    solid,
    plaster,
    dark,
    iron,
    glow,
    texture,
  })
  const updateDetails = details({ N,S,door,radio,terminal:console04,box,cyl,group,label,screen,wire,models,s })
  const annex = wings({
    footprint, models, screen,
    scene,
    group,
    box,
    cyl,
    lamp,
    glow,
    label,
    wire,
    solid,
    plaster,
    green,
    iron,
    pine,
    floor,
    dark,
    tv,
    panels,
  })
  const shadow = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 5, 64, 64, 64)
    g.addColorStop(0, '#000e')
    g.addColorStop(1, '#0000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  for (const [a, b, c, d] of colliders) {
    const m = new T.Mesh(
      new T.PlaneGeometry(b - a + 1.6, d - c + 1.6),
      new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }),
    )
    m.rotation.x = -Math.PI / 2
    m.position.set((a + b) / 2, 0.002, (c + d) / 2)
    scene.add(m)
  }
  const updateModels = dressStation({
    scene,
    N,
    E,
    S,
    W,
    box,
    cyl,
    wire,
    label,
    material,
    group,
    glow,
    texture,
    shadow,
    tv,
    radio,
    clock,
    map,
    bus,
    archive,
    door,
    lid,
    locker,
    drawer,
    sheet,
    coat,
    first,
    second,
    third,
    fuse,
    mark,
    nodes,
    coords,
    switches,
    parts,
    panels,
  })
  // One fixed shadow map projects moonlight through the window. Moving puzzle pieces stay dynamic.
  const moon = new T.SpotLight(0x9bdcff, 119, 11, 0.62, 0.48, 1.56)
  moon.position.set(-1.68, 3.12, -4.76)
  moon.target.position.set(0.9, 0, 1.6)
  moon.castShadow = true
  moon.shadow.mapSize.set(2048, 2048)
  moon.shadow.radius = 3
  moon.shadow.bias = -0.0002
  moon.shadow.normalBias = 0.007
  moon.shadow.autoUpdate = false
  moon.shadow.needsUpdate = true
  scene.add(moon, moon.target)
  for (const mesh of scene.children) if (mesh.isMesh) mesh.receiveShadow = true
  for (const mesh of N.children)
    if (mesh.isMesh && mesh.position.z >= 0 && !mesh.material.transparent) {
      mesh.castShadow = true
      mesh.receiveShadow = true
    }
  fittings(panels)
  bake()
  for (const part of [tv, radio])
    part.traverse((m) => {
      if (m.isMesh && !m.material.transparent) m.castShadow = true
    })
  const renderLight = lighting(scene, N)
  const fixed = [
    scene,
    ...walls,
    ...Object.values(panels),
    door,
    lid,
    locker,
    drawer,
    directory,
    first,
    second,
    third,
    fuse,
    hatch,
  ]
  scene.traverse((m) => {
    if (m.userData.fixedChildren) fixed.push(m)
    if (m.userData.print) m.castShadow = false
    if (m.material?.isMeshStandardMaterial) m.material.onBeforeCompile = localLighting
  })
  batchFixed(
    fixed,
    new Set([
      ...switches,
      ...signs,
      overrideLabel,
      resetLabel,
      contactLabel,
      routeLabel,
      inserted,
      needle,
      fuseIn,
    ]),
  )
  scene.traverse((m) => {
    if (!m.isMesh) return
    indexSurface(m.geometry)
    // All transforms of a fixed mesh are inherited from its group.
    if (
      !switches.includes(m) &&
      m !== inserted &&
      m !== fuseIn &&
      !m.isInstancedMesh &&
      !m.material.isMeshBasicMaterial
    ) {
      m.updateMatrix()
      m.matrixAutoUpdate = false
    }
  })
  scene.updateMatrixWorld(true)
  const approach = (v, target, dt) => T.MathUtils.damp(v, target, 10, dt)
  function animate(dt, t, loading, won, onPhone) {
    annex(s, t, dt)
    updateDetails(dt)
    runoff(t, s)
    updateWeather(t, s)
    updateSheet(s)
    updateRack(dt)
    updateEditor(dt, t)
    moon.color.setHex(s.stage >= 8 && !s.ending ? 0xff4728 : 0x9bdcff)
    updatePhone(dt, t, ringing(s), onPhone)
    overtime.visible = s.past === 1 || s.past === 3
    renderLight(s)
    updateModels(t, s)
    signs.forEach((v, i) => (v.visible = i === (s.past || (s.stage >= 8 ? 3 : 0))))
    const move = (obj, k, v) => (obj[k] = approach(obj[k], v, dt))
    if (s.past !== moon.userData.era) {
      moon.userData.era = s.past
      moon.shadow.needsUpdate = true
    }
    move(drawer.position, 'z', s.bureau && !s.past ? 1.69 : 1.17)
    lid.rotation.y = approach(lid.rotation.y, s.cabinet && !s.past ? -1.77 : 0, Math.min(dt, 0.024))
    landing.visible = door.rotation.y > 0.008 || won || !!s.ending
    if (drops) drops.visible = s.ending !== 'Answered'
    move(door.rotation, 'y', won ? 1.53 : s.ending ? 0.075 : 0)
    move(hatch.rotation, 'x', s.archive && !s.past ? 2.67 : 0)
    move(needle.position, 'x', -0.214 + 0.0612 * s.channel)
    const failed = !s.past && (s.step === 'spare' || s.step === 'install')
    move(meter.rotation, 'z', failed ? .91 : -.18 + .09 * Math.sin(t * 17))
    move(mark.rotation, 'z', (-s.channel * Math.PI) / 4)
    inserted.position.z = T.MathUtils.damp(
      inserted.position.z,
      0.65 - loading * 0.39,
      s.step === 'roll' ? 2.4 : 10,
      dt,
    )
    inserted.visible = loading > 0 || (s.step === 'roll' && inserted.position.z < 0.63)
    first.visible = false
    second.visible = false
    third.visible = false
    fuse.visible = !s.fuse
    move(fuseIn.position, 'z', s.test || s.past === 1 ? 0.092 : 0.32)
    fuseIn.visible = s.test || s.past === 1
    move(key.position, 'z', s.cover && !s.past ? 0.176 : 0.31)
    key.visible = s.cover && !s.past
    const testing = !!lampMode(s)
    contactLabel.visible = resetLabel.visible = testing
    overrideLabel.visible = routeLabel.visible = !testing
    sign.visible = false
    linkPrint.visible = !sign.visible
    coat.visible = s.past !== 1
    for (const [id, b] of Object.entries(parts)) move(b.position, 'z', 0.025)
    switches.forEach((b, i) => move(b.position, 'y', s.sequence.includes(i) ? 0.086 : -0.057))
    for (const { link, a, b } of links) {
      const start = s.path.indexOf(a),
        end = s.path.indexOf(b)
      link.material = start >= 0 && end >= 0 && Math.abs(start - end) === 1 ? lit : unlit
    }
    nodes.forEach((b, i) => {
      b.cap.material = material(litSite(s, i) ? 0xffac41 : 0x567169)
      move(b.position, 'z', litSite(s, i) ? 0.019 : 0.048)
    })
    // The puzzle advances before speech ends. Keep the hands on the recorded minute.
    const hour = s.frameTime ? Number(s.frameTime.slice(-5,-3)) : s.hour
    const minute = s.frameTime ? Number(s.frameTime.slice(-2)) : s.minute
    move(hr.rotation, 'z', -((hour % 12 + minute / 60) * Math.PI) / 6)
    move(min.rotation, 'z', -minute * Math.PI / 30)
    overhead.intensity =
      (s.past === 2 || (!s.locked && !s.past) ? 12 : s.past === 3 ? 1 : s.stage >= 8 ? 1.1 : 1.68) +
      0.13 * Math.sin(t * 46)
    beacon.color.setHex(s.ending ? 0x67ffa1 : 0xff491b).multiplyScalar(3)
    spill.intensity = s.ending ? 16*Math.abs(Math.sin(door.rotation.y)) : 0
    alarm.color.setHex(s.ending ? 0x51ff94 : 0xff3816)
    alarm.intensity = s.ending
      ? 2
      : !s.locked || s.past === 1 || s.past === 2
        ? 0
        : (s.stage >= 8 ? 7 : 3.3) * (1 + 0.43 * Math.sin(t * 3))
    displays.forEach((f) => f(t))
  }
  Object.assign(models, { drawer, door, radio, terminal:console04, locker, paper:sheet, clock, map, patch:panels.patch, scope:panels.scope })
  for (const {leaf,id} of gates.doors) models[id] = leaf
  return { models, crt, landing, gates, door, drawer, lid, panels, colliders, animate, parts, tv, meter }
}
