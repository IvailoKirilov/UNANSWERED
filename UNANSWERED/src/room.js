import * as T from 'three'
import { lines, channels, towers, tape } from './game.js'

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
      mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.66, flatShading: true }))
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
    m.geometry = new T.CylinderGeometry(r, r, h, 16)
    if (front) m.rotation.x = Math.PI / 2
    return m
  }
  function glow(color) {
    return new T.MeshBasicMaterial({ color })
  }
  function texture(w, h, draw) {
    const a = document.createElement('canvas')
    a.width = w
    a.height = h
    draw(a.getContext('2d'), w, h)
    const t = new T.CanvasTexture(a)
    t.colorSpace = T.SRGBColorSpace
    t.magFilter = T.NearestFilter
    return t
  }
  function worn(color, grain = 1) {
    const map = texture(256, 256, (c, w, h) => {
      c.fillStyle = color
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 18000; i++) {
        c.fillStyle = Math.random() > 0.5 ? '#00000012' : '#ffffcc09'
        c.fillRect(
          Math.random() * w,
          Math.random() * h,
          1 + Math.random() * grain,
          1 + Math.random() * 2,
        )
      }
      for (let i = 0; i < 65; i++) {
        c.fillStyle = '#1409000c'
        c.fillRect(Math.random() * 256, Math.random() * 256, Math.random() * 8, Math.random() * 120)
      }
    })
    return new T.MeshStandardMaterial({ map })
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
    })
    return box(p, x, y, z, w, h, 0.006, new T.MeshBasicMaterial({ map }), id)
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
    const mesh = new T.Mesh(new T.TubeGeometry(curve, 24, r, 6, false), material(c))
    p.add(mesh)
  }
  function panel(p, id, x, y, z, w, h, c = iron) {
    const g = group(p, x, y, z)
    g.userData.panel = id
    panels[id] = g
    g.userData.distance = Math.max(h * 1.12, w * 0.94)
    box(g, 0, 0, -0.11, w, h, 0.22, c)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        cyl(g, a * (w / 2 - 0.035), b * (h / 2 - 0.035), 0.005, 0.012, 0.014, trim, null, true)
    return g
  }
  function button(g, x, y, w, str, id, c = dark) {
    const b = group(g, x, y, 0.025)
    parts[id] = b
    b.userData.id = id
    box(b, 0, 0, 0, w, 0.095, 0.055, c)
    label(b, 0, 0, 0.03, w * 0.94, 0.065, str, c === red ? '#8f2d18' : '#18201d')
    return b
  }
  function screen(p, x, y, z, w, h, read, color = '#9fffe0') {
    const map = texture(512, Math.round((512 * h) / w), () => {})
    const m = box(p, x, y, z, w, h, 0.02, new T.MeshBasicMaterial({ map }))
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
      m.geometry = surface
    }
    return m
  }
  const plaster = worn('#797866'),
    pine = worn('#584231', 20),
    green = worn('#394e47'),
    oak = worn('#86593b', 35)
  for (let i = 0; i < 28; i++)
    box(scene, 0, -0.061, -3.375 + i * 0.25, 8, 0.12, 0.246, i % 3 ? pine : oak)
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
      box(p, -w / 2 + j * 0.25 + 0.125, 0.51, 0.025, 0.244, 1.02, 0.06, green)
    for (const y of [0.08, 1.03, 3.09]) box(p, 0, y, 0.07, w, 0.09, 0.11, dark)
    for (let j = 0; j < 3; j++) box(p, 0, 2.84 + j * 0.05, 0.06, w, 0.026, 0.03, iron)
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) box(p, x, 1.6, 0.09, 0.14, 3.2, 0.16, pine)
  })
  // Silhouettes outside the window
  const sky = texture(1024, 512, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#1c3446')
    grad.addColorStop(0.55, '#789b9e')
    grad.addColorStop(1, '#0a1c24')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 60; i++) {
        let x = Math.random() * w,
          y = Math.random() * 360 - 80 + j * 64
        c.fillStyle = ['#344f58', '#162e35', '#08191c'][j]
        c.fillRect(x - 2, y, 4, h)
        for (let k = 0; k < 19; k++) {
          const a = y + k * 19,
            r = k * 4 + 8
          c.beginPath()
          c.moveTo(x, a)
          c.lineTo(x - r, a + 48)
          c.lineTo(x, a + 36)
          c.lineTo(x + r, a + 50)
          c.fill()
        }
      }
  })
  box(N, 0, 1.9, -3.45, 28, 12, 0.01, new T.MeshBasicMaterial({ map: sky }))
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
      new T.LineBasicMaterial({ color: 0xb9e8ef, transparent: true, opacity: 0.32 }),
    ),
  )
  for (let i = 0; i < 6; i++) box(scene, 0, 3.13, i * 1.18 - 3, 8, 0.16, 0.13, pine)
  for (const x of [-1.95, 1.95]) {
    box(scene, x, 2.98, 0, 1.55, 0.09, 0.28, dark)
    for (const z of [-0.08, 0.08]) box(scene, x, 2.92, z, 1.35, 0.04, 0.045, glow(0xbcdcd4))
  }
  const overhead = lamp(scene, 0, 2.82, -0.1, 0xc5eee7, 9, 7)
  scene.add(new T.HemisphereLight(0xc2dcf6, 0x976f58, 0.61))
  lamp(N, 0, 2, 0.32, 0x74cfff, 5.2, 4)
  const alarm = lamp(S, -0.95, 2.32, 0.44, 0xff3816, 2, 4)
  // Desk and cabinet
  box(N, 0, 0.86, 0.65, 6, 0.1, 1.12, oak)
  solid(0, -2.86, 6.05, 1.17)
  for (const x of [-2.6, 2.6, -1.73, 1.73]) box(N, x, 0.41, 0.61, 0.09, 0.82, 0.95, iron)
  for (let i = 0; i < 2; i++) box(N, -2.16, 0.19 + i * 0.25, 0.65, 0.76, 0.23, 1, green)
  const drawer = group(N, -2.16, 0.69, 1.17)
  drawer.userData.id = 'drawer'
  box(drawer, 0, 0, 0, 0.8, 0.24, 0.055, green)
  box(drawer, 0, 0, 0.05, 0.22, 0.04, 0.07, trim)
  box(drawer, 0, -0.09, -0.34, 0.77, 0.03, 0.64, dark)
  for (const a of [-1, 1]) box(drawer, a * 0.37, 0, -0.34, 0.03, 0.2, 0.65, wood)
  label(drawer, 0, 0.073, 0.032, 0.24, 0.05, 'M. VALE')
  function cassette(p, x, y, z, n) {
    const g = group(p, x, y, z)
    g.userData.id = 'vhs' + n
    box(g, 0, 0, 0, 0.37, 0.075, 0.22, dark)
    for (const a of [-1, 1]) cyl(g, a * 0.118, 0.04, 0, 0.044, 0.008, trim)
    label(g, 0, 0, 0.112, 0.32, 0.052, 'VHS  /  0' + n, '#e1c897', '#251913')
    label(g, 0, 0.041, 0, 0.14, 0.088, '0' + n, '#e1c897', '#251913').rotation.x = -Math.PI / 2
    return g
  }
  label(drawer, 0.25, -0.071, -0.18, 0.153, 0.058, 'HELP', '#191815', '#ad8065').rotation.x =
    -Math.PI / 2
  const first = cassette(drawer, 0, -0.032, -0.29, 1)
  // Desk lamp, paperwork and clutter
  lamp(N, -1.83, 1.405, 0.78, 0xffaa4b, 3.3, 2.7)
  const sheet = group(N, -2.14, 0.92, 0.89, 0.16)
  sheet.userData.id = 'paper'
  box(sheet, 0, 0, 0, 0.42, 0.015, 0.52, tan)
  label(sheet, 0, 0.012, -0.15, 0.36, 0.076, 'DUTY ORDER', '#cabe98', '#3c2616').rotation.x =
    -Math.PI / 2
  for (let i = 0; i < 8; i++)
    box(sheet, 0, 0.01, -0.07 + i * 0.032, 0.29 - (i % 3) * 0.04, 0.005, 0.006, iron)
  for (let i = 0; i < 6; i++)
    box(
      N,
      -2.7 + i * 0.038,
      0.94 + i * 0.042,
      0.54,
      0.42,
      0.04,
      0.52,
      i % 2 ? green : tan,
    ).rotation.y = i * 0.15
  const mug = cyl(N, -1.23, 1.02, 0.98, 0.088, 0.22, tan)
  cyl(N, -1.23, 1.131, 0.98, 0.075, 0.005, dark)
  wire(
    N,
    [
      [-1.16, 1.09, 0.98],
      [-1.08, 1.04, 0.98],
      [-1.16, 0.97, 0.98],
    ],
    0.014,
    tan,
  )
  const directory = group(N, -0.5, 1.987, 0.178)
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
  const radio = panel(N, 'radio', -0.35, 1.244, 1.02, 1.35, 0.66)
  screen(
    radio,
    -0.16,
    0.12,
    0.012,
    0.79,
    0.19,
    () =>
      s.past === 1 || s.past === 3
        ? s.buried
          ? 'STATIC'
          : 'CH  ' +
            channels[s.channel] +
            ' / ' +
            (s.channel === (s.past === 1 ? 6 : 4) ? 'RX' : 'SCAN')
        : s.stage < 3
          ? '! LOCKDOWN'
          : s.stage < 5
            ? 'NO CARRIER'
            : 'CH  ' +
              channels[s.channel] +
              '  /  ' +
              (s.channel === 4 || (s.channel === 6 && s.stage >= 10) ? '▮▮▮▮' : '▮'),
    '#ffbd69',
  )
  const dial = cyl(radio, 0.467, 0.04, 0.062, 0.141, 0.115, dark, 'tune', true)
  const mark = group(radio, 0.467, 0.04, 0.124)
  box(mark, 0, 0.09, 0, 0.015, 0.065, 0.01, tan, 'tune')
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    box(radio, 0.467 + 0.18 * Math.sin(a), 0.04 + 0.18 * Math.cos(a), 0.01, 0.018, 0.018, 0.01, tan)
  }
  button(radio, -0.438, -0.14, 0.25, 'LISTEN', 'listen')
  button(radio, -0.13, -0.14, 0.28, 'STATIC', 'file')
  button(radio, 0.17, -0.14, 0.24, 'SEND', 'send', red)
  label(radio, 0.46, -0.21, 0.01, 0.25, 0.06, 'TUNE / ↕')
  for (let i = 0; i < 7; i++) box(radio, -0.62, 0.16 - i * 0.04, 0.015, 0.058, 0.018, 0.014, dark)
  wire(N, [
    [0.245, 0.959, 0.975],
    [0.38, 0.944, 1.028],
    [0.49, 1.02, 0.71],
    [1.28, 1.02, 0.61],
  ])
  // Television
  const tv = group(N, 1.55, 0.91, 0.7, -0.14)
  tv.userData.id = 'tv'
  box(tv, 0, 0.68, 0, 1.32, 0.96, 0.76, pine)
  box(tv, 0, 0.675, 0.384, 1.26, 0.9, 0.035, dark)
  screen(tv, -0.107, 0.675, 0.411, 0.96, 0.77, (t) =>
    s.past
      ? 'REC ●|' + String(Math.floor(t) % 60).padStart(2, '0') + ' SP'
      : tape(s)
        ? '▶  PLAY|TAPE 0' + tape(s)
        : s.stage >= 8
          ? 'CAM 06|BEHIND YOU'
          : 'AV 1|– – : – –',
  )
  for (let i = 0; i < 12; i++) box(tv, 0.5, 0.34 + i * 0.028, 0.407, 0.16, 0.01, 0.02, trim)
  for (const y of [0.8, 1]) cyl(tv, 0.5, y, 0.43, 0.075, 0.07, trim, null, true)
  box(tv, 0, 0.1, 0, 1.18, 0.19, 0.8, iron)
  box(tv, -0.11, 0.1, 0.414, 0.71, 0.085, 0.03, dark)
  label(tv, 0.39, 0.1, 0.417, 0.2, 0.07, '▶ VHS')
  const inserted = box(tv, -0.11, 0.1, 0.51, 0.55, 0.065, 0.27, dark)
  lamp(tv, -0.1, 0.68, 0.59, 0x51ffd0, 1.8, 2.5)

  const bus = panel(W, 'bus', -0.55, 1.53, 0.32, 1.6, 1.06, green)
  label(bus, 0, 0.4, 0.01, 1.18, 0.104, '06    /    EMERGENCY BUS')
  const switches = []
  for (let i = 0; i < 5; i++) {
    const n = [4, 2, 0, 1, 3][i],
      x = (i - 2) * 0.28
    label(bus, x, 0.23, 0.01, 0.23, 0.077, lines[n])
    box(bus, x, 0.028, 0.024, 0.15, 0.25, 0.04, dark, 'line' + n)
    switches[n] = box(bus, x, 0, 0.09, 0.124, 0.092, 0.113, tan, 'line' + n)
  }
  cyl(bus, -0.52, -0.316, 0.04, 0.096, 0.08, dark, 'socket', true)
  const fuseIn = cyl(bus, -0.52, -0.316, 0.092, 0.066, 0.049, tan, 'socket', true)
  label(bus, -0.29, -0.32, 0.006, 0.2, 0.08, 'FUSE')
  button(bus, 0.48, -0.32, 0.32, 'TEST', 'test', red)
  screen(bus, 0.064, -0.324, 0.018, 0.34, 0.1, () =>
    s.past === 1 ? 'TEST' : s.stage >= 3 ? 'LIVE' : s.test ? 'READY' : 'OPEN',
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
    unlit = glow(0xd0bb83),
    lit = glow(0xff8d32)
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 5],
    [0, 3],
    [3, 4],
    [4, 5],
    [1, 4],
    [2, 4],
  ]) {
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
  cyl(clock, 0, 0.167, 0.016, 0.465, 0.038, dark, null, true)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    label(
      clock,
      0.38 * Math.sin(a),
      0.167 + 0.38 * Math.cos(a),
      0.041,
      0.081,
      0.072,
      String(i || 12),
    )
  }
  const hr = group(clock, 0, 0.167, 0.058),
    min = group(clock, 0, 0.167, 0.079)
  box(hr, 0, 0.11, 0, 0.042, 0.235, 0.02, tan)
  box(min, 0, 0.157, 0, 0.024, 0.326, 0.02, red)
  button(clock, -0.36, -0.484, 0.251, 'HOUR', 'hour')
  button(clock, -0.056, -0.484, 0.282, 'MIN', 'minute')
  button(clock, 0.316, -0.484, 0.37, 'RELEASE', 'release', red)
  // Rear wall
  const door = group(S, -1.62, 0, 0.13)
  door.userData.id = 'door'
  box(S, -0.99, 1.16, 0.065, 1.42, 2.32, 0.1, dark)
  box(door, 0.63, 1.12, 0, 1.26, 2.24, 0.095, green)
  for (const y of [0.48, 1.43]) box(door, 0.63, y, 0.056, 1, 0.75, 0.033, iron)
  label(door, 0.63, 1.61, 0.086, 0.74, 0.177, 'EXIT   /   06')
  box(door, 1.06, 1.02, 0.113, 0.238, 0.05, 0.16, trim)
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
  const second = cassette(locker, 0, 1.205, 0.395, 2)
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
  const signs = [
    'REPORT EVERY CALL',
    'EVERY CALL IS RECORDED',
    'YOUR NAME IS ON IT',
    'NOBODY CALLED',
  ].map((str) => label(E, -1.7, 1.92, 0.1, 1.27, 0.23, str, '#572a21', '#efdab0'))
  label(S, 1.47, 2.44, 0.102, 1.19, 0.13, '06   /   STORES')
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
  const moon = new T.SpotLight(0x9bdcff, 43, 11, 0.62, 0.48, 1.56)
  moon.position.set(-1.68, 3.12, -4.76)
  moon.target.position.set(0.9, 0, 1.6)
  moon.castShadow = true
  moon.shadow.mapSize.set(1024, 1024)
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
  for (const part of [tv, radio])
    part.traverse((m) => {
      if (m.isMesh && !m.material.transparent) m.castShadow = true
    })
  const approach = (v, target, dt) => T.MathUtils.damp(v, target, 10, dt)
  function animate(dt, t, loading, won) {
    updateModels(t, s)
    signs.forEach((v, i) => (v.visible = i === (s.past || (s.stage >= 8 ? 3 : 0))))
    const move = (obj, k, v) => (obj[k] = approach(obj[k], v, dt))
    move(drawer.position, 'z', s.drawer && !s.past ? 1.69 : 1.17)
    move(lid.rotation, 'y', s.cabinet && !s.past ? -1.77 : 0)
    move(door.rotation, 'y', won ? -1.53 : 0)
    move(hatch.position, 'y', s.archive ? 0.61 : -0.166)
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
    move(hr.rotation, 'z', (-(s.buried && s.past ? 2 : s.hour % 12) * Math.PI) / 6)
    move(min.rotation, 'z', (-(s.buried && s.past ? 35 : s.minute) * Math.PI) / 30)
    overhead.intensity =
      (s.past === 1 ? 15 : s.past === 3 ? 1 : s.stage >= 8 ? 4.1 : 7.5) + 0.13 * Math.sin(t * 46)
    alarm.intensity = s.past === 1 ? 0 : (s.stage >= 8 ? 7 : 3.3) * (1 + 0.43 * Math.sin(t * 3))
    displays.forEach((f) => f(t))
    for (let i = 0; i < drops.length; i += 6) {
      drops[i + 1] -= dt * (2 + (i % 7) * 0.42)
      if (drops[i + 1] < 1) drops[i + 1] = 2.85
      drops[i + 4] = drops[i + 1] + 0.11
    }
    rain.attributes.position.needsUpdate = true
  }
  return { panels, colliders, animate, parts, tv }
}
