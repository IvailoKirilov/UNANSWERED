import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Build the small parts in local coordinates so each instrument can be replaced independently.
export function dressStation({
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
}) {
  const black = 0x101819,
    rubber = 0x242925,
    enamel = 0x31534a,
    mint = 0x89a299,
    brass = 0xb08a4d,
    ivory = 0xd5c8a5,
    rust = 0xad4627,
    chrome = 0xa9aea4,
    leather = 0x603e2a,
    wine = 0x632f22
  const pi = Math.PI,
    sides = [-1, 1]
  const amber = glow(0xff9838),
    green = glow(0x84ffb9),
    red = glow(0xfd4423)
  const batch = new Map()
  // Bake decorative pieces into one vertex-coloured mesh per parent. Moving controls keep their IDs.
  function detail(p, m) {
    if (!batch.has(p)) batch.set(p, [])
    batch.get(p).push(m)
    return m
  }
  function block(p, x, y, z, w, h, d, c) {
    return detail(p, box(p, x, y, z, w, h, d, c))
  }
  function cone(p, x, y, z, top, bottom, h, c, n = 12) {
    const m = block(p, x, y, z, 1, 1, 1, c)
    m.geometry = new T.CylinderGeometry(top, bottom, h, n)
    return m
  }
  function cap(p, x, y, z, r, d, c, n = 12) {
    const m = cone(p, x, y, z, r, r, d, c, n)
    m.rotation.x = pi / 2
    return m
  }
  function ring(p, x, y, z, r, width, c, n = 24) {
    const m = block(p, x, y, z, 1, 1, 1, c)
    m.geometry = new T.TorusGeometry(r, width, 5, n)
    return m
  }
  function bar(p, a, b, r, c) {
    const v = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(v)
    const m = cone(p, ...v.addScaledVector(d, 0.5).toArray(), r, r, d.length, c, 8)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
    return m
  }
  function frame(p, x, y, z, w, h, t, c) {
    for (const a of sides) {
      block(p, x + (a * (w - t)) / 2, y, z, t, h, t, c)
      block(p, x, y + (a * (h - t)) / 2, z, w - t * 2, t, t, c)
    }
  }
  function shadowPlane(p, x, y, z, w, h, opacity = 0.85, floor = false) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: shadow, transparent: true, opacity, depthWrite: false }),
    )
    m.position.set(x, y, z)
    if (floor) m.rotation.x = -pi / 2
    m.raycast = () => {}
    p.add(m)
  }
  function flare(p, x, y, z, w, h, color, opacity) {
    const canvas = texture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#fff')
      g.addColorStop(0.28, '#ffffff50')
      g.addColorStop(1, '#ffffff00')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    })
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: canvas,
        color,
        opacity,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    m.scale.set(w, h, 1)
    m.position.set(x, y, z)
    m.raycast = () => {}
    p.add(m)
    return m
  }
  // Laminated housings, stamped rails and screw heads.
  for (const g of Object.values(panels)) {
    const { x: w, y: h } = g.children[0].scale
    frame(g, 0, 0, -0.038, w + 0.068, h + 0.068, 0.065, black)
    frame(g, 0, 0, -0.012, w + 0.032, h + 0.032, 0.031, g === map ? brass : mint)
    for (const a of sides)
      for (const b of sides) {
        const x = a * (w / 2 - 0.035),
          y = b * (h / 2 - 0.035)
        cap(g, x, y, 0.012, 0.016, 0.009, chrome, 8)
        block(g, x, y, 0.018, 0.023, 0.004, 0.004, black).rotation.z = a * b * 0.65
      }
    shadowPlane(g, 0, -0.04, -g.position.z + 0.008, w * 1.72, h * 1.72, 0.94)
  }
  for (const button of Object.values(parts)) {
    const w = button.children[0].scale.x
    frame(button, 0, 0, -0.014, w + 0.025, 0.121, 0.013, black)
    block(button, 0, 0.044, 0.024, w - 0.01, 0.006, 0.009, chrome)
  }
  // TV with a stepped escutcheon, tuner surrounds, side vents and tape transport.
  frame(tv, -0.107, 0.675, 0.408, 1.017, 0.827, 0.029, 0x927d55)
  frame(tv, -0.107, 0.675, 0.424, 0.982, 0.795, 0.017, black)
  frame(tv, 0, 0.678, 0.376, 1.316, 0.953, 0.033, leather)
  for (const a of sides) {
    for (let i = 0; i < 15; i++)
      block(tv, a * 0.663, 0.87, -0.256 + i * 0.032, 0.012, 0.31, 0.015, black)
    for (let i = 0; i < 5; i++)
      block(tv, a * 0.664, 0.414 + i * 0.038, -0.045, 0.013, 0.018, 0.481, black)
    block(tv, a * 0.493, 0.018, 0, 0.14, 0.037, 0.66, black)
  }
  for (const y of [0.8, 1]) {
    ring(tv, 0.5, y, 0.456, 0.076, 0.008, brass)
    cap(tv, 0.5, y, 0.473, 0.061, 0.024, black)
    block(tv, 0.5, y, 0.492, 0.022, 0.119, 0.022, mint).rotation.z = y === 1 ? 0.4 : -0.75
  }
  label(tv, 0.497, 0.677, 0.422, 0.163, 0.047, 'VELA', '#9e855b', '#151c17')
  label(tv, -0.406, 0.24, 0.421, 0.289, 0.039, 'COLOR   /   14  S')
  cyl(tv, 0.52, 0.264, 0.435, 0.014, 0.028, red, null, true)
  frame(tv, -0.11, 0.1, 0.433, 0.735, 0.111, 0.013, 0x66726c)
  for (let i = 0; i < 6; i++)
    block(tv, 0.303 + i * 0.047, 0.045, 0.422, 0.038, 0.023, 0.032, i === 0 ? rust : chrome)
  for (let i = 0; i < 7; i++)
    block(tv, -0.537, 0.043 + i * 0.019, 0.409, 0.067, 0.007, 0.015, black)
  const tvGlow = flare(tv, -0.13, 0.675, 0.52, 1.64, 1.25, 0x42ffdb, 0.138)
  // Ribbed tuning knob and a physical channel scale.
  ring(radio, 0.467, 0.04, 0.05, 0.152, 0.012, chrome)
  for (let i = 0; i < 32; i++) {
    const a = (i * pi) / 16
    block(
      mark,
      0.134 * Math.sin(a),
      0.134 * Math.cos(a),
      -0.029,
      0.009,
      0.017,
      0.043,
      0x58625c,
    ).rotation.z = -a
  }
  cap(mark, 0, 0, -0.001, 0.103, 0.008, 0x37423e)
  ring(mark, 0, 0, 0.004, 0.097, 0.004, 0x928870)
  block(mark, 0, 0.089, 0.009, 0.013, 0.062, 0.007, ivory)
  mark.userData.id = 'tune'
  frame(radio, -0.16, 0.12, 0.018, 0.837, 0.228, 0.018, black)
  label(
    radio,
    -0.384,
    -0.267,
    0.012,
    0.47,
    0.045,
    'MR–72   /   FIELD RECEIVER',
    '#242c27',
    '#e2c289',
  )
  for (let i = 0; i < 14; i++)
    block(radio, 0.06 + i * 0.022, -0.268, 0.012, 0.011, 0.05, 0.016, black)
  for (const a of sides) {
    block(radio, a * 0.685, 0, -0.27, 0.045, 0.62, 0.48, black)
    for (let j = 0; j < 12; j++)
      block(radio, a * 0.714, 0.1, -0.078 - j * 0.031, 0.016, 0.3, 0.012, 0x697972)
    bar(radio, [a * 0.62, 0.319, -0.13], [a * 0.62, 0.378, -0.13], 0.016, chrome)
  }
  bar(radio, [-0.62, 0.378, -0.13], [0.62, 0.378, -0.13], 0.015, rubber)
  block(radio, 0, 0, -0.33, 1.32, 0.642, 0.42, 0x3c4740)
  // A weighted communications microphone with a bent gooseneck and coiled lead.
  const mic = group(N, 0.58, 0.915, 0.891, -0.35)
  cone(mic, 0, 0.043, 0, 0.122, 0.161, 0.084, black)
  cone(mic, 0, 0.093, 0, 0.061, 0.086, 0.03, chrome)
  block(mic, 0, 0.084, 0.093, 0.076, 0.021, 0.036, rust)
  wire(
    mic,
    [
      [0, 0.087, 0],
      [0.026, 0.278, -0.055],
      [0, 0.435, 0.015],
    ],
    0.026,
    chrome,
  )
  const head = group(mic, 0, 0.56, 0.035)
  head.rotation.x = -0.19
  cone(head, 0, 0, 0, 0.098, 0.098, 0.227, 0x65746f)
  for (const a of sides)
    cone(head, 0, a * 0.134, 0, a === 1 ? 0.055 : 0.098, a === 1 ? 0.098 : 0.055, 0.044, black)
  for (let j = 0; j < 8; j++) cone(head, 0, -0.089 + j * 0.026, 0, 0.101, 0.101, 0.014, black)
  block(head, 0, 0, 0.101, 0.022, 0.221, 0.01, chrome)
  label(head, 0, 0, 0.112, 0.069, 0.061, '06', '#863818', '#ffe7b0')
  const coil = []
  for (let i = 0; i < 129; i++) {
    const a = (i * pi) / 4
    coil.push(
      new T.Vector3(
        0.548 - i * 0.004,
        0.948 + Math.cos(a) * 0.024,
        1.053 + 0.114 * Math.sin((i * pi) / 128) + 0.027 * Math.sin(a),
      ),
    )
  }
  N.add(
    new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(coil), 152, 0.008, 5, false),
      material(black),
    ),
  )
  // Articulated lamp with a spun metal shade and brass pivot bolts.
  cone(N, -1.45, 0.951, 0.55, 0.124, 0.188, 0.081, enamel)
  cone(N, -1.45, 1.006, 0.55, 0.057, 0.068, 0.07, brass)
  for (const a of sides) {
    const z = 0.55 + a * 0.037
    bar(N, [-1.45, 1.014, z], [-1.291, 1.519, z], 0.017, enamel)
    bar(N, [-1.291, 1.519, z], [-1.821, 1.765, z + 0.15], 0.018, enamel)
  }
  for (const [x, y, z] of [
    [-1.45, 1.014, 0.55],
    [-1.291, 1.519, 0.55],
    [-1.821, 1.765, 0.7],
  ]) {
    cap(N, x, y, z, 0.046, 0.128, black)
    cap(N, x, y, z + 0.065, 0.028, 0.018, brass, 8)
  }
  const shade = group(N, -1.834, 1.617, 0.708)
  shade.rotation.z = -0.29
  cone(shade, 0, 0.074, 0, 0.069, 0.089, 0.129, enamel)
  cone(shade, 0, -0.044, 0, 0.088, 0.238, 0.126, enamel)
  cone(shade, 0, -0.109, 0, 0.239, 0.242, 0.021, brass)
  cyl(shade, 0, -0.123, 0, 0.222, 0.012, glow(0xffdd8f))
  flare(shade, 0, -0.148, 0.058, 0.88, 0.57, 0xff9832, 0.32)
  wire(
    N,
    [
      [-1.48, 0.971, 0.55],
      [-1.417, 1.53, 0.541],
      [-1.63, 1.765, 0.59],
      [-1.82, 1.712, 0.7],
    ],
    0.01,
    black,
  )
  // Paper clips and pencil, coffee bands, desk edge and tape library.
  block(sheet, 0, 0.012, -0.232, 0.189, 0.018, 0.039, 0x444940)
  block(sheet, 0, 0.024, -0.233, 0.111, 0.012, 0.02, chrome)
  const pencil = group(N, -1.808, 0.925, 0.934, -0.32)
  block(pencil, 0, 0, 0, 0.021, 0.02, 0.307, 0xd78c27)
  block(pencil, 0, 0, 0.151, 0.023, 0.022, 0.044, 0x933727)
  cap(pencil, 0, 0, 0.121, 0.014, 0.027, chrome)
  for (const y of [1.046, 1.068, 1.119]) cone(N, -1.23, y, 0.98, 0.09, 0.09, 0.011, enamel)
  block(N, 0, 0.838, 1.216, 6.014, 0.045, 0.018, leather)
  for (let j = 0; j < 2; j++) block(N, -2.16, 0.185 + j * 0.25, 1.184, 0.21, 0.03, 0.067, chrome)
  const colors = [rust, 0x657565, 0xc49036, 0x774439, 0x4c6a69, 0xb5a481]
  for (let i = 0; i < 6; i++) {
    const b = group(N, 2.284 + 0.106 * i, 0.917, 0.71, -0.07)
    b.rotation.z = i === 5 ? -0.153 : 0
    const h = 0.486 + 0.056 * (i % 3)
    block(b, 0, h / 2, 0, 0.101, h, 0.394, colors[i])
    block(b, 0, h * 0.64, 0.202, 0.078, 0.199, 0.011, ivory)
    for (let j = 0; j < 4; j++)
      block(b, 0, h * 0.754 - j * 0.022, 0.209, 0.047, 0.006, 0.007, black)
    cap(b, 0, 0.095, 0.206, 0.022, 0.014, black)
  }
  for (const g of [first, second, third]) {
    for (const a of sides) {
      cone(g, a * 0.118, 0.045, 0, 0.039, 0.039, 0.005, black)
      cone(g, a * 0.118, 0.048, 0, 0.022, 0.022, 0.005, ivory)
      cone(g, a * 0.118, 0.052, 0, 0.011, 0.011, 0.004, black, 6)
    }
    block(g, 0, 0.041, -0.086, 0.352, 0.008, 0.024, 0x505751)
    block(g, 0, 0.045, 0.071, 0.149, 0.007, 0.012, rust)
  }
  for (const [x, z, w, d] of [
    [1.55, 0.741, 2.22, 1.12],
    [-0.35, 0.831, 2.23, 0.77],
    [-1.23, 0.98, 0.385, 0.331],
    [-1.45, 0.55, 0.69, 0.52],
    [0.58, 0.891, 0.61, 0.471],
    [2.55, 0.721, 1.11, 0.81],
    [-2.63, 0.546, 0.856, 0.77],
  ])
    shadowPlane(N, x, 0.913, z, w, d, 0.94, true)

  // Emergency bus with lights tied to the physical switch positions.
  const lamps = []
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.28,
      n = [4, 2, 0, 1, 3][i]
    frame(bus, x, 0.023, 0.024, 0.195, 0.299, 0.019, 0x75837b)
    cap(bus, x, -0.178, 0.012, 0.029, 0.021, black)
    lamps[n] = cyl(bus, x, -0.178, 0.027, 0.016, 0.018, green, 'line' + n, true)
    for (const a of sides) block(bus, x + a * 0.102, 0.036, 0.023, 0.009, 0.222, 0.026, black)
    const handle = switches[n]
    // These children inherit the lever's local scale.
    for (let j = 0; j < 3; j++)
      block(handle, 0, (j - 1) * 0.178, 0.502, 0.782, 0.067, 0.088, leather)
  }
  ring(bus, -0.52, -0.316, 0.064, 0.102, 0.016, brass)
  label(
    bus,
    0.099,
    -0.448,
    0.01,
    1.059,
    0.058,
    'ISOLATE BEFORE SERVICE     /     F   SAFETY',
    '#8a411f',
    '#ffdfab',
  )
  for (let i = 0; i < 5; i++) {
    const x = -1 + 0.17 * i
    for (const y of [0.48, 0.91]) cone(W, x, y, 0.16, 0.053, 0.053, 0.069, chrome)
  }
  // Route board has a surveyed landscape printed under the terminals.
  const contour = texture(768, 448, (c, w, h) => {
    c.fillStyle = '#324a48'
    c.fillRect(0, 0, w, h)
    c.lineWidth = 1
    c.strokeStyle = '#9fbba53d'
    for (let i = 0; i < w; i += 32) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i, h)
      c.moveTo(0, i)
      c.lineTo(w, i)
      c.stroke()
    }
    c.strokeStyle = '#d3bb7c64'
    for (const [x, y] of [
      [16, 92],
      [521, 401],
      [777, 112],
    ]) {
      for (let j = 1; j < 25; j++) {
        c.beginPath()
        for (let i = 0; i <= 90; i++) {
          const a = (i / 90) * 2 * pi,
            r = j * (9 + 1.6 * Math.cos(4 * a) + Math.sin(a * 7 + j * 0.09))
          c.lineTo(x + r * Math.cos(a), y + 0.824 * r * Math.sin(a))
        }
        c.stroke()
      }
    }
    c.strokeStyle = '#65a3ab'
    c.lineWidth = 7
    c.beginPath()
    c.moveTo(295, -5)
    c.bezierCurveTo(422, 110, 186, 289, 351, 459)
    c.stroke()
  })
  box(map, 0, 0.048, 0.001, 1.744, 0.855, 0.002, new T.MeshBasicMaterial({ map: contour }))
  frame(map, 0, 0.048, 0.005, 1.758, 0.871, 0.011, brass)
  const LEDs = []
  coords.forEach(([x, y], i) => {
    ring(map, x, y, 0.036, 0.088, 0.012, brass)
    LEDs[i] = cyl(map, x, y, 0.094, 0.035, 0.008, green, 'node' + i, true)
  })
  ring(map, -0.66, -0.49, 0.082, 0.086, 0.009, brass)
  // Enamel clock. The hands sit above the printed tick marks.
  ring(clock, 0, 0.167, 0.038, 0.47, 0.031, brass, 48)
  ring(clock, 0, 0.167, 0.043, 0.439, 0.009, chrome, 48)
  for (let i = 0; i < 60; i++) {
    const a = (i * pi) / 30
    block(
      clock,
      0.424 * Math.sin(a),
      0.167 + 0.424 * Math.cos(a),
      0.043,
      i % 5 ? 0.005 : 0.012,
      i % 5 ? 0.015 : 0.033,
      0.005,
      ivory,
    ).rotation.z = -a
  }
  cap(clock, 0, 0.167, 0.09, 0.037, 0.026, brass)
  cap(clock, 0, 0.167, 0.112, 0.018, 0.019, black, 8)
  label(clock, 0, 0.012, 0.041, 0.211, 0.051, 'RELAY  06', '#161f1f', '#b5a16e')
  // Drive status lights and archive hardware.
  const pulses = []
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.064
    cap(archive, x, 0.045, 0.009, 0.02, 0.018, black)
    pulses.push(cyl(archive, x, 0.045, 0.021, 0.013, 0.012, amber, null, true))
  }
  frame(archive, 0, -0.16, 0.025, 1.27, 0.378, 0.02, chrome)
  for (let i = 0; i < 8; i++) block(S, -2.85, 0.247 + i * 0.054, 0.69, 1.11, 0.023, 0.048, black)
  for (const x of [-3.455, -2.244]) block(S, x, 0.411, 0.682, 0.05, 0.721, 0.057, mint)
  // Industrial fan with angular, pitched blades and a fixed wire cage.
  const fan = group(S, -2.85, 2.284, 0.154)
  block(fan, 0, 0, -0.07, 1.088, 1.031, 0.15, enamel)
  cap(fan, 0, 0, 0.007, 0.485, 0.016, black, 32)
  const blades = group(fan, 0, 0, 0.054)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5
    const blade = block(
      blades,
      Math.sin(a) * 0.249,
      Math.cos(a) * 0.249,
      0,
      0.165,
      0.359,
      0.027,
      0x657771,
    )
    blade.rotation.set(0, 0.34, -a + 0.19, 'ZXY')
  }
  for (let i = 1; i <= 5; i++) ring(fan, 0, 0, 0.136, 0.092 * i, 0.009, 0x303f3c, 32)
  for (let i = 0; i < 6; i++)
    block(fan, 0, 0, 0.15, 0.015, 0.94, 0.013, 0x54605c).rotation.z = (i * pi) / 6
  cap(fan, 0, 0, 0.16, 0.089, 0.056, chrome)
  // Utility coat and the ticket in its breast pocket.
  block(S, 0.281, 2.435, 0.119, 0.768, 0.095, 0.102, leather)
  bar(S, [0.26, 2.441, 0.14], [0.26, 2.352, 0.281], 0.018, brass)
  cone(coat, 0, 0.465, 0, 0.122, 0.254, 0.205, 0x4f372b, 8).scale.z = 0.54
  cone(coat, 0, 0.145, 0, 0.249, 0.197, 0.47, 0x654032, 10).scale.z = 0.55
  cone(coat, 0, -0.344, 0, 0.197, 0.269, 0.518, 0x5f4030, 10).scale.z = 0.55
  for (const a of sides) {
    const sleeve = cone(coat, a * 0.258, 0.051, 0, 0.118, 0.074, 0.814, 0x574033, 8)
    sleeve.rotation.z = a * 0.133
    block(coat, a * 0.097, 0.402, 0.132, 0.093, 0.306, 0.031, 0x927157).rotation.z = -a * 0.46
    block(coat, a * 0.119, -0.23, 0.121, 0.147, 0.175, 0.038, 0x72503a)
    block(coat, a * 0.119, -0.149, 0.146, 0.151, 0.041, 0.018, 0x3e3029)
    cone(coat, a * 0.305, -0.336, 0, 0.085, 0.081, 0.075, 0x29251f)
  }
  for (let i = 0; i < 6; i++) cap(coat, 0, 0.201 - 0.123 * i, 0.138, 0.014, 0.017, brass)
  block(coat, 0.114, 0.145, 0.145, 0.121, 0.094, 0.019, ivory).rotation.z = -0.131
  block(coat, 0.116, 0.075, 0.165, 0.138, 0.119, 0.014, leather)
  // Hinges, kick plates, lock and edge guards.
  for (const y of [0.237, 1.142, 2.014]) {
    cone(door, 0, y, 0.073, 0.035, 0.177 * 0.2, 0.182, chrome)
    cone(lid, 0, y, 0.044, 0.023, 0.023, 0.115, black)
  }
  for (const y of [0.48, 1.43]) frame(door, 0.63, y, 0.075, 1.052, 0.809, 0.031, 0x52645e)
  block(door, 0.63, 0.115, 0.086, 1.065, 0.169, 0.022, 0x686b5c)
  block(door, 1.122, 1, 0.085, 0.132, 0.331, 0.042, black)
  cap(door, 1.122, 0.927, 0.132, 0.042, 0.054, brass)
  for (let i = 0; i < 9; i++)
    block(door, 0.178 + 0.113 * i, 0.116, 0.103, 0.025, 0.146, 0.008, black).rotation.z = -0.63
  const exitLamp = flare(S, -1, 2.444, 0.394, 2.43, 1.285, 0xff3d19, 0.55)
  frame(lid, 0.56, 1.114, 0.033, 1.034, 2.113, 0.016, 0x596f60)
  for (let i = 0; i < 5; i++)
    block(lid, 0.56, 1.901 + i * 0.051, 0.063, 0.542, 0.021, 0.047, 0x748576).rotation.x = 0.487
  label(lid, 0.55, 0.461, 0.046, 0.483, 0.162, '⚡  220 V', '#bc8735', '#181813')
  label(locker, 0, 1.144, 0.579, 0.527, 0.071, 'BUS   /   VHS  II')
  for (let i = 0; i < 3; i++) cone(fuse, 0, -0.054 + i * 0.054, 0, 0.072, 0.072, 0.021, ivory)
  // Window, exterior firs and light through the rain.
  for (let i = 0; i < 6; i++)
    block(
      N,
      0,
      2.664 - 0.051 * i,
      0.166,
      4.873,
      0.022,
      0.111,
      i % 2 ? 0x687775 : 0x54625e,
    ).rotation.x = 0.316
  for (const x of [-2.235, -0.937, 0.944, 2.231])
    block(N, x, 2.534, 0.217, 0.015, 0.344, 0.016, black)
  for (let i = 0; i < 24; i++) {
    const x = -7 + i * 0.621,
      y = 2.432 + 0.726 * Math.sin(i * 17.325),
      z = -0.738 - (1.969 * ((i * 17) % 19)) / 19
    cone(N, x, 0.794, z, 0.041, 0.105, 3.319, 0x172425, 7)
    for (let j = 0; j < 6; j++) {
      const fir = cone(
        N,
        x,
        y - j * 0.372,
        z,
        0.008,
        0.288 + 0.074 * j,
        0.941,
        i % 3 ? 0x193b38 : 0x274445,
        7,
      )
      fir.rotation.y = j * 0.321
    }
  }
  for (const x of [-1.95, 1.95]) flare(scene, x, 2.863, 0, 2.53, 0.633, 0xb7f8ff, 0.246)
  // A worn runner breaks up the floorboards.
  const mat = texture(256, 416, (c, w, h) => {
    c.fillStyle = '#213737'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 130; i++) {
      c.fillStyle = i % 2 ? '#314543' : '#182725'
      c.fillRect(6, i * 3.2, 244, 1.8)
    }
    c.strokeStyle = '#917956'
    c.lineWidth = 3
    c.strokeRect(10, 10, w - 20, h - 20)
    c.lineWidth = 1
    c.strokeRect(15, 15, w - 30, h - 30)
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = '#070c0c36'
      c.fillRect(Math.random() * w, Math.random() * h, 4, 2)
    }
  })
  box(scene, 0.09, 0.003, -0.141, 2.61, 0.011, 3.494, new T.MeshStandardMaterial({ map: mat }))
  // Combine only fixed local details. Ray tests still hit the enclosing instrument group.
  for (const [parent, meshes] of batch) {
    const pieces = meshes.map((m) => {
      m.updateMatrix()
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      g.applyMatrix4(m.matrix)
      g.computeVertexNormals()
      const color = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < color.length; i += 3) m.material.color.toArray(color, i)
      g.setAttribute('color', new T.BufferAttribute(color, 3))
      parent.remove(m)
      return g
    })
    const geometry = mergeGeometries(pieces)
    const mesh = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.59 }),
    )
    parent.add(mesh)
  }
  return (t, s) => {
    blades.rotation.z = t * (s.past === 3 ? 0 : 0.91)
    tvGlow.material.opacity = 0.131 + 0.012 * Math.sin(28 * t)
    exitLamp.material.opacity = 0.358 + 0.104 * Math.sin(3 * t)
    lamps.forEach((v, i) => (v.material = s.sequence.includes(i) ? green : material(black)))
    pulses.forEach(
      (v, i) => (v.material = s.archive ? green : s.knocks.length > i ? amber : material(black)),
    )
    LEDs.forEach(
      (v, i) =>
        (v.material =
          s.path.includes(i) || (s.past === 2 && s.span && i === 1) ? amber : material(black)),
    )
  }
}
