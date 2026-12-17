import { workshop } from './workshop.js'
import { setDressing } from './dressing.js'
import { editor } from './editor.js'
import { instruments } from './instruments.js'
import { finish, soften, background, lighting } from './hd.js'
import * as T from 'three'
import { edges, amps, lines, channels, towers, tape } from './game.js'

import { dressStation } from './models.js'
export function room(scene, s) {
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
  function label(p, x, y, z, w, h, str, bg = '#182321', fg = '#eee4bd', id) {
    const map = texture(512, Math.max(32, Math.round((512 * h) / w)), (c, W, H) => {
      c.fillStyle = bg
      c.fillRect(0, 0, W, H)
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold ' + Math.floor(Math.min(H * 0.76, 820 / str.length)) + 'px monospace'
      c.fillText(str, W / 2, H * 0.51, 480)
      c.strokeStyle = '#e3cda050'
      c.lineWidth = 1.5
      c.strokeRect(4, 4, W - 8, H - 8)
      for (let i = 0; i < 1100; i++) {
        c.fillStyle = i % 2 ? '#100c0961' : '#ecd6aa20'
        c.fillRect(Math.random() * W, Math.random() * H, Math.random() * 3, Math.random() * 2)
      }
      const shade = c.createLinearGradient(0, 0, W, H)
      shade.addColorStop(0, '#0004')
      shade.addColorStop(0.37, '#fff1')
      shade.addColorStop(1, '#0003')
      c.fillStyle = shade
      c.fillRect(0, 0, W, H)
    })
    return box(
      p,
      x,
      y,
      z,
      w,
      h,
      0.006,
      new T.MeshStandardMaterial({
        map,
        roughness: 0.52,
        emissiveMap: map,
        emissive: 0xffffff,
        emissiveIntensity: 0.42,
      }),
      id,
    )
  }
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
    label(b, 0, 0, 0.03, w * 0.94, 0.065, str, c === red ? '#8f2d18' : '#18201d')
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
      if (H > 260) {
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
        c.fillText('SP     /     TRACKING   ▂▃▅▆', 48, H - 51)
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
    group(scene, 4, 0, 0, -Math.PI / 2),
    group(scene, 0, 0, 3.5, Math.PI),
    group(scene, -4, 0, 0, Math.PI / 2),
  ]
  const [N, E, S, W] = walls
  walls.forEach((p, i) => {
    const w = i % 2 ? 7 : 8
    if (i) box(p, 0, 1.6, -0.06, w, 3.2, 0.12, plaster)
    else {
      box(p, 0, 0.54, -0.06, 8, 1.08, 0.12, plaster)
      box(p, 0, 2.95, -0.06, 8, 0.5, 0.12, plaster)
      for (const a of [-1, 1]) box(p, a * 3.2, 1.89, -0.06, 1.6, 1.62, 0.12, plaster)
    }
    for (let j = 0; j < w * 4; j++)
      box(p, -w / 2 + j * 0.25 + 0.125, 0.51, 0.025, 0.244, 1.02, 0.06, wainscot)
    for (const y of [0.08, 1.03, 3.09]) box(p, 0, y, 0.07, w, 0.09, 0.11, dark)
    for (let j = 0; j < 3; j++) box(p, 0, 2.84 + j * 0.05, 0.06, w, 0.026, 0.03, iron)
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) box(p, x, 1.6, 0.09, 0.14, 3.2, 0.16, pine)
  })
  // Silhouettes outside the window
  const runoff = background(N)
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) box(N, x, 1.88, 0.04, 0.08, 1.7, 0.15, pine)
  for (const y of [1.08, 2.22, 2.69]) box(N, 0, y, 0.04, 4.9, 0.065, 0.16, iron)
  const rain = new T.BufferGeometry(),
    drops = new Float32Array(360 * 6)
  for (let i = 0; i < drops.length; i += 6) {
    drops[i] = Math.random() * 5 - 2.5
    drops[i + 3] = drops[i] + 0.014
    drops[i + 1] = Math.random() * 2.2
    drops[i + 2] = drops[i + 5] = -0.12
  }
  rain.setAttribute('position', new T.BufferAttribute(drops, 3))
  N.add(
    new T.LineSegments(
      rain,
      new T.LineBasicMaterial({
        color: 0xb9e8ef,
        transparent: true,
        opacity: 0.071,
        depthWrite: false,
      }),
    ),
  )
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
  const alarm = lamp(S, -0.95, 2.32, 0.44, 0xff3816, 2, 4)
  // Desk and cabinet
  solid(0, -2.86, 6.05, 1.17)
  const desktop = finish('oak', 0xe0b68b, [2.4, 0.51], 0.36, 0.085, 0.5)
  soften(box(N, 0, 0.901, 0.625, 6.01, 0.021, 1.128, desktop), 0.008)
  lamp(N, -1.89, 1.58, 0.33, 0xff9834, 0.282, 1.1)
  const { furnishings, receiver, television, timepiece, fittings, bake } = workshop({
    group,
    label,
    texture,
  })
  const drawer = furnishings({ N, E, S, W, group, solid })
  label(drawer, 0, 0.083, 0.031, 0.275, 0.047, 'M. VALE')
  function cassette(p, x, y, z, n) {
    const g = group(p, x, y, z)
    g.userData.id = 'vhs' + n
    soften(box(g, 0, 0, 0, 0.37, 0.075, 0.22, dark), 0.008)
    for (const a of [-1, 1]) cyl(g, a * 0.118, 0.04, 0, 0.044, 0.008, trim)
    label(g, 0, 0, 0.112, 0.32, 0.052, 'VHS  /  0' + n, '#e1c897', '#251913')
    label(g, 0, 0.041, 0, 0.14, 0.088, '0' + n, '#e1c897', '#251913').rotation.x = -Math.PI / 2
    return g
  }
  label(drawer, 0.25, -0.071, -0.18, 0.153, 0.058, 'HELP', '#191815', '#ad8065').rotation.x =
    -Math.PI / 2
  const first = cassette(drawer, 0, -0.032, -0.29, 1)
  // Desk lamp, paperwork and clutter
  lamp(N, -1.83, 1.405, 0.78, 0xff993b, 0.82, 2.7)
  const sheet = group(N, -2.14, 0.92, 0.89, 0.16)
  sheet.userData.id = 'paper'
  box(sheet, 0, 0, 0, 0.42, 0.015, 0.52, tan)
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
  N.add(mug)
  mug.position.set(-1.23, 0.913, 0.98)
  cyl(
    N,
    -1.23,
    1.113,
    0.98,
    0.081,
    0.005,
    new T.MeshStandardMaterial({ color: 0x1a0804, roughness: 0.12 }),
  )
  wire(
    N,
    [
      [-1.154, 1.091, 0.98],
      [-1.09, 1.087, 0.98],
      [-1.078, 1.034, 0.98],
      [-1.101, 0.996, 0.98],
      [-1.154, 0.974, 0.98],
    ],
    0.012,
    enamel,
  )
  const directory = group(N, -0.687, 2.062, 0.178)
  directory.userData.id = 'directory'
  box(directory, 0, 0, 0, 1.54, 0.32, 0.045, iron)
  label(directory, 0, 0.099, 0.027, 1.44, 0.084, 'FIELD   /   CHANNEL INDEX', '#873e20', '#ffdfae')
  ;['PINE B', 'LAKE E', 'MILL C', 'HILL H', 'FIRE D', 'BASE A'].forEach((word, i) => {
    label(
      directory,
      ((i % 3) - 1) * 0.48,
      i < 3 ? 0.005 : -0.092,
      0.027,
      0.47,
      0.088,
      word,
      '#decc9a',
      '#251c16',
    )
  })
  const radio = group(N, -0.44, 1.173, 1.02)
  radio.scale.setScalar(0.78)
  panels.radio = radio
  radio.userData = { panel: 'radio', distance: 1.425 }
  const { knob: mark, needle } = receiver(radio)
  soften(box(radio, 0, -0.254, -0.349, 1.285, 0.153, 0.699, green))
  soften(box(radio, 0.273, 0.408, -0.169, 0.651, 0.152, 0.334, dark))
  screen(
    radio,
    0.273,
    0.408,
    0.011,
    0.582,
    0.119,
    () =>
      s.past === 3 && s.buried
        ? 'STATIC'
        : !s.past && s.stage < 5
          ? '! LOCKDOWN'
          : 'CH  ' +
            channels[s.channel] +
            '  /  ' +
            (s.past === 4 ? 'ECHO' : s.armed ? 'LIVE' : 'SCAN'),
    '#ffbd69',
  )
  button(radio, -0.449, -0.25, 0.25, 'LISTEN', 'listen')
  button(radio, 0.092, -0.25, 0.253, 'STATIC', 'file')
  button(radio, 0.422, -0.25, 0.243, 'SEND', 'send', red)
  label(radio, -0.175, -0.25, 0.017, 0.217, 0.063, 'TUNE ↑', '#29271f', '#fff0ad', 'tune')
  wire(N, [
    [0.03, 0.959, 0.975],
    [0.375, 0.943, 1.053],
    [0.355, 0.931, 0.51],
    [1.44, 0.941, 0.39],
  ])
  // Television
  const tv = group(N, 1.63, 0.914, 0.662, -0.17)
  tv.scale.setScalar(0.735)
  tv.userData.id = 'tv'
  television(tv)
  screen(tv, -0.14, 0.774, 0.369, 0.824, 0.635, (t) =>
    s.past === 4
      ? 'LIVE|' + (3 - s.echo.length) + ' INSIDE'
      : s.denials
        ? 'M. VALE|ON DUTY'
        : s.past
          ? 'REC ●|' + String(Math.floor(t) % 60).padStart(2, '0') + ' SP'
          : tape(s)
            ? '▶  PLAY|TAPE 0' + tape(s)
            : s.stage >= 8
              ? 'CAM 06|BEHIND YOU'
              : 'AV 1|NO SIGNAL',
  )
  soften(box(tv, 0, 0.1, 0, 1.22, 0.19, 0.8, gunmetal), 0.021)
  box(tv, -0.11, 0.1, 0.414, 0.71, 0.085, 0.03, dark)
  label(tv, 0.39, 0.1, 0.417, 0.2, 0.07, '▶ VHS')
  const inserted = box(tv, -0.11, 0.1, 0.51, 0.55, 0.065, 0.27, dark)
  lamp(tv, -0.1, 0.68, 0.59, 0x51ffd0, 0.42, 2.5)

  const bus = panel(W, 'bus', -0.55, 1.53, 0.32, 1.6, 1.06, green)
  label(bus, 0, 0.4, 0.01, 1.18, 0.104, '06    /    EMERGENCY BUS')
  const switches = []
  for (let i = 0; i < 5; i++) {
    const n = [4, 2, 0, 1, 3][i],
      x = (i - 2) * 0.28
    label(bus, x, 0.23, 0.01, 0.23, 0.077, lines[n] + ' ' + amps[n] + 'A')
    box(bus, x, 0.028, 0.024, 0.15, 0.25, 0.04, dark, 'line' + n)
    switches[n] = box(bus, x, 0, 0.09, 0.124, 0.092, 0.113, tan, 'line' + n)
  }
  cyl(bus, -0.52, -0.316, 0.04, 0.096, 0.08, dark, 'socket', true)
  const fuseIn = cyl(bus, -0.52, -0.316, 0.092, 0.066, 0.049, tan, 'socket', true)
  label(bus, -0.29, -0.32, 0.006, 0.2, 0.08, 'FUSE')
  button(bus, 0.48, -0.32, 0.32, 'TEST', 'test', red)
  screen(bus, 0.064, -0.324, 0.018, 0.34, 0.1, () =>
    s.past === 1
      ? 'TEST'
      : s.stage >= 3 && (s.stage !== 10 || s.boost)
        ? 'LIVE'
        : s.test
          ? s.sequence.reduce((a, i) => a + amps[i], 0) + ' A'
          : 'OPEN',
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
  label(map, 0, 0.54, 0.01, 1.43, 0.101, 'L I N E   /   PINE  >  BASE')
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
    nodes[i] = cyl(map, x, y, 0.048, 0.083, 0.086, iron, 'node' + i, true)
    label(map, x, y - 0.137, 0.05, 0.255, 0.075, towers[i], '#151f1c', '#fce9b9', 'node' + i)
  })
  const signButton = button(map, 0.55, -0.497, 0.38, 'LINK', 'link', red)
  const sign = label(signButton, 0, 0, 0.035, 0.36, 0.069, 'SIGN', '#8f2d18')
  cyl(map, -0.66, -0.49, 0.045, 0.086, 0.084, trim, 'key', true)
  box(map, -0.66, -0.49, 0.096, 0.018, 0.105, 0.024, dark, 'key')
  const key = box(map, -0.66, -0.49, 0.14, 0.123, 0.039, 0.096, 0xc79942, 'key')
  label(map, -0.275, -0.5, 0.008, 0.45, 0.071, 'OVERRIDE KEY')
  const clock = panel(W, 'clock', 1.64, 1.65, 0.27, 1.15, 1.38)
  const { hr, min } = timepiece(clock)
  button(clock, -0.36, -0.484, 0.251, 'HOUR', 'hour')
  button(clock, -0.056, -0.484, 0.282, 'MIN', 'minute')
  button(clock, 0.316, -0.484, 0.37, 'RELEASE', 'release', red)
  // Rear wall
  const door = group(S, -1.62, 0, 0.13)
  door.userData.id = 'door'
  box(S, -0.99, 1.16, 0.065, 1.42, 2.32, 0.1, dark)
  box(door, 0.63, 1.12, 0, 1.26, 2.24, 0.095, green)
  for (const y of [0.48, 1.43]) box(door, 0.63, y, 0.056, 1, 0.75, 0.033, gunmetal)
  label(door, 0.63, 1.61, 0.086, 0.74, 0.177, 'EXIT   /   06')
  soften(box(door, 1.026, 1.02, 0.177, 0.246, 0.041, 0.051, trim), 0.018)
  cyl(door, 1.116, 1.02, 0.131, 0.042, 0.114, trim, null, true)
  box(S, -1, 2.46, 0.21, 0.53, 0.127, 0.21, glow(0xff491b))
  const locker = group(S, 1.47, 0, 0.07)
  solid(-1.47, 3.14, 1.22, 0.72)
  box(locker, 0, 1.12, 0, 1.18, 2.24, 0.09, iron)
  for (const a of [-1, 1]) box(locker, a * 0.56, 1.12, 0.29, 0.07, 2.24, 0.58, green)
  for (const y of [0.1, 0.58, 1.14, 1.63, 2.2]) box(locker, 0, y, 0.29, 1.12, 0.05, 0.57, green)
  const lid = group(locker, -0.56, 0, 0.61)
  lid.userData.id = 'locker'
  box(lid, 0.56, 1.12, 0, 1.12, 2.23, 0.06, green)
  label(lid, 0.56, 1.68, 0.04, 0.68, 0.146, 'SUPPLY')
  for (let i = 0; i < 5; i++) box(lid, 0.56, 1.88 + i * 0.051, 0.04, 0.53, 0.023, 0.02, dark)
  box(lid, 1, 1.08, 0.067, 0.05, 0.31, 0.08, trim)
  // Stand the cassette on its long edge. The full face is a physical target.
  const second = cassette(locker, 0, 1.275, 0.395, 2)
  second.rotation.x = Math.PI / 2
  const fuse = group(locker, 0, 1.785, 0.39)
  fuse.userData.id = 'fuse'
  cyl(fuse, 0, 0, 0, 0.061, 0.25, tan)
  for (const y of [-0.103, 0.103]) cyl(fuse, 0, y, 0, 0.067, 0.055, trim)
  label(locker, 0, 1.635, 0.58, 0.43, 0.075, 'FUSE')
  lamp(locker, 0, 1.52, 0.47, 0xffcf88, 0.36, 1.4)
  const archive = panel(S, 'archive', -2.85, 1.22, 0.67, 1.39, 0.86)
  solid(2.85, 3.14, 1.45, 0.75)
  box(S, -2.85, 0.405, 0.36, 1.39, 0.81, 0.63, green)
  label(archive, 0, 0.329, 0.007, 1, 0.089, 'PULSE ARCHIVE')
  button(archive, -0.26, 0.158, 0.38, '• SHORT', 'short')
  button(archive, 0.26, 0.158, 0.38, '— LONG', 'long')
  const third = cassette(archive, 0, -0.17, 0.063, 3)
  const hatch = box(archive, 0, -0.166, 0.218, 1.21, 0.36, 0.046, green)
  const coat = group(S, 0.26, 1.74, 0.22)
  coat.userData.id = 'coat'

  // Steel utility pipes and storage
  for (const x of [-2.84, 2.9])
    for (let i = 0; i < 2; i++) cyl(E, x + i * 0.14, 1.6, 0.139, 0.058, 3.2, iron)
  for (const x of [-2.45, 2.25]) {
    box(E, x, 0.56, 0.27, 0.68, 1.12, 0.43, green)
    for (let i = 0; i < 15; i++) box(E, x, 0.19 + i * 0.052, 0.5, 0.57, 0.026, 0.026, dark)
    solid(3.73, x, 0.56, 0.73)
  }
  solid(-3.82, 0.55, 0.4, 1.65)
  solid(-3.82, -1.64, 0.4, 1.2)
  solid(3.82, 0, 0.4, 1.92)
  const updateEditor = editor(s, { N, panel, group, box, cyl, label, button, screen, green })
  const updateRack = instruments(s, { E, panel, cyl, box, button, group, label, texture, green })
  solid(3.82, 1.92, 0.4, 1.57)
  solid(3.82, -1.92, 0.4, 1.57)
  const signs = [
    'REPORT EVERY CALL',
    'EVERY CALL IS RECORDED',
    'YOUR NAME IS ON IT',
    'NOBODY CALLED',
    'YOU ARE STILL HERE',
  ].map((str) => label(E, 0, 2.35, 0.1, 1.27, 0.14, str, '#572a21', '#efdab0'))
  label(S, 1.47, 2.53, 0.138, 1.19, 0.13, '06   /   STORES')
  const settleDust = setDressing({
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
  const approach = (v, target, dt) => T.MathUtils.damp(v, target, 10, dt)
  function animate(dt, t, loading, won) {
    runoff(t, s)
    settleDust(t)
    updateRack(dt)
    updateEditor(dt, t)
    moon.color.setHex(s.past === 4 ? 0xff4728 : 0x9bdcff)
    renderLight(s)
    updateModels(t, s)
    signs.forEach((v, i) => (v.visible = i === (s.past || (s.stage >= 8 ? 3 : 0))))
    const move = (obj, k, v) => (obj[k] = approach(obj[k], v, dt))
    if (s.past !== moon.userData.era) {
      moon.userData.era = s.past
      moon.shadow.needsUpdate = true
    }
    move(drawer.position, 'z', s.drawer && !s.past ? 1.69 : 1.17)
    move(lid.rotation, 'y', s.cabinet && !s.past ? -1.77 : 0)
    move(door.rotation, 'y', won ? -1.53 : 0)
    move(hatch.position, 'y', s.archive && s.past !== 4 ? 0.61 : -0.166)
    move(needle.position, 'x', -0.214 + 0.0612 * s.channel)
    move(mark.rotation, 'z', (-s.channel * Math.PI) / 4)
    move(inserted.position, 'z', 0.65 - loading * 0.39)
    inserted.visible = loading > 0
    first.visible = !s.stage && !s.past
    second.visible = s.stage === 3
    third.visible = s.stage === 6
    fuse.visible = !s.fuse
    move(fuseIn.position, 'z', s.test || s.past === 1 ? 0.092 : 0.32)
    fuseIn.visible = s.test || s.past === 1
    move(key.position, 'z', s.key ? 0.14 : 0.38)
    key.visible = s.key
    sign.visible = s.past === 2
    mug.visible = true
    coat.visible = s.past !== 1
    for (const [id, b] of Object.entries(parts)) move(b.position, 'z', 0.025)
    switches.forEach((b, i) => move(b.position, 'y', s.sequence.includes(i) ? 0.086 : -0.057))
    for (const { link, a, b } of links) {
      const start = s.path.indexOf(a),
        end = s.path.indexOf(b)
      link.material = start >= 0 && end >= 0 && Math.abs(start - end) === 1 ? lit : unlit
    }
    nodes.forEach((b, i) => {
      b.material = material(
        s.path.includes(i) || (s.past === 2 && i === 1 && s.span) ? 0xffac41 : 0x567169,
      )
      move(b.position, 'z', s.path.includes(i) ? 0.019 : 0.048)
    })
    move(hr.rotation, 'z', (-(s.buried && s.past === 3 ? 2 : s.hour % 12) * Math.PI) / 6)
    move(min.rotation, 'z', (-(s.buried && s.past === 3 ? 35 : s.minute) * Math.PI) / 30)
    overhead.intensity =
      (s.past === 1 ? 15 : s.past === 3 ? 1 : s.stage >= 8 ? 1.1 : 1.68) + 0.13 * Math.sin(t * 46)
    alarm.intensity = s.past === 1 ? 0 : (s.stage >= 8 ? 7 : 3.3) * (1 + 0.43 * Math.sin(t * 3))
    displays.forEach((f) => f(t))
    for (let i = 0; i < drops.length; i += 6) {
      if (drops[i + 1] > 2.85) drops[i + 1] = 1
      drops[i + 1] -= (s.past === 4 ? -1 : 1) * dt * (2 + (i % 7) * 0.42)
      if (drops[i + 1] < 1) drops[i + 1] = 2.85
      drops[i + 4] = drops[i + 1] + 0.11
    }
    rain.attributes.position.needsUpdate = true
  }
  return { drawer, panels, colliders, animate, parts, tv }
}
