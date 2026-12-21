import * as T from 'three'
import { finish, soften } from './hd.js'

const tau = Math.PI * 2
const vec = (x, y, z) => new T.Vector3(x, y, z)
function mesh(parent, geometry, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, mat)
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
function tube(parent, points, r, mat, closed = false, steps = 48) {
  const curve = new T.CatmullRomCurve3(points, closed)
  return mesh(parent, new T.TubeGeometry(curve, steps, r, 8, closed), mat)
}

// A repeatable, tileable pebbled surface. Specular highlights break up at the
// scale of the grain while the larger folds belong to the cushion geometry.
function grain(size, strength) {
  let seed = 73
  const pixels = new Uint8Array(size * size)
  for (let i = 0; i < pixels.length; i++) {
    seed = (seed * 16807) % 2147483647
    pixels[i] = 128 + strength * (seed / 2147483647 - 0.5)
  }
  const map = new T.DataTexture(pixels, size, size, T.RedFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

export function telephone(panel, { box, cyl, group, label, glow }) {
  const resin = new T.MeshPhysicalMaterial({
    color: 0x201e1a,
    roughness: 0.29,
    clearcoat: 0.32,
    clearcoatRoughness: 0.24,
    bumpMap: grain(256, 96),
    bumpScale: 0.0015,
  })
  const cable = new T.MeshStandardMaterial({ color: 0x121414, roughness: 0.55 })
  const brass = finish('steel', 0xc6a267, [0.24, 0.25], 0.26, 0.66, 0.42)
  const steel = finish('steel', 0x909a91, [0.4, 0.51], 0.35, 0.61, 0.41)
  const cradle = group(panel, -0.43, 0.017, 0)
  cradle.userData = { id: 'phone', fixedChildren: true }
  soften(box(cradle, 0, 0, 0.013, 0.224, 0.587, 0.025, steel), 0.012)
  soften(box(cradle, 0, 0, 0.028, 0.202, 0.568, 0.021, cable), 0.009)
  const handset = group(cradle, 0, 0, 0.133)
  handset.userData.fixedChildren = true
  // Arched grip with a narrower waist and a thin mould parting line.
  const path = new T.CatmullRomCurve3([
    vec(0, -0.213, 0.007),
    vec(0, -0.155, 0.034),
    vec(0, -0.113, 0.062),
    vec(0, 0, 0.074),
    vec(0, 0.113, 0.062),
    vec(0, 0.155, 0.034),
    vec(0, 0.213, 0.007),
  ])
  const grip = new T.TubeGeometry(path, 48, 1, 32, false)
  const pos = grip.attributes.position
  for (let i = 0; i <= 48; i++) {
    const t = i / 48,
      p = path.getPointAt(t),
      r = 0.036 + 0.019 * Math.abs(2 * t - 1) ** 3
    for (let j = 0; j <= 32; j++) {
      const n = i * 33 + j,
        v = vec().fromBufferAttribute(pos, n).sub(p)
      pos.setXYZ(n, p.x + v.x * r * 1.16, p.y + v.y * r, p.z + v.z * r)
    }
  }
  grip.computeVertexNormals()
  mesh(handset, grip, resin)
  for (const f of [-1, 1]) {
    tube(
      handset,
      Array.from({ length: 25 }, (_, j) => {
        const t = j / 24,
          p = path.getPointAt(t)
        p.x = f * 1.16 * (0.036 + 0.019 * Math.abs(2 * t - 1) ** 3)
        return p
      }),
      0.0014,
      cable,
    )
    const cup = group(handset, 0, 0.211 * f, 0)
    cup.rotation.x = f * 0.13
    cup.userData.fixedChildren = true
    const profile = [
      [0, -0.085],
      [0.056, -0.085],
      [0.071, -0.081],
      [0.082, -0.071],
      [0.085, -0.061],
      [0.085, -0.046],
      [0.081, -0.041],
      [0.078, -0.04],
      [0.076, -0.023],
      [0.071, 0.009],
      [0.065, 0.033],
      [0.058, 0.046],
      [0.044, 0.056],
      [0.029, 0.061],
      [0, 0.063],
    ]
    const shell = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      56,
    )
    mesh(cup, shell, resin).rotation.x = Math.PI / 2
    for (const z of [-0.066, -0.057, -0.048]) cyl(cup, 0, 0, z, 0.086, 0.003, cable, null, true)
    cyl(cup, 0, 0, -0.086, 0.055, 0.003, cable, null, true)
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      cyl(cup, 0.037 * Math.cos(a), 0.037 * Math.sin(a), -0.088, 0.004, 0.002, 0x040505, null, true)
    }
    for (const x of [-0.077, 0.077]) {
      cyl(cradle, x, 0.26 * f, 0.042, 0.008, 0.01, brass, null, true)
      soften(box(cradle, x, 0.135 * f, 0.067, 0.022, 0.035, 0.086, steel), 0.009)
      cyl(cradle, x, 0.135 * f, 0.113, 0.015, 0.022, cable, null, true)
    }
  }
  // Slim bezel around the terminal glass and a small amber call lens.
  for (const f of [-1, 1]) {
    soften(box(panel, 0.117, 0.037 + f * 0.211, 0.067, 0.788, 0.023, 0.02, steel), 0.006)
    soften(box(panel, 0.117 + f * 0.386, 0.037, 0.067, 0.018, 0.411, 0.02, steel), 0.006)
  }
  cyl(cradle, 0, 0.33, 0.017, 0.036, 0.034, brass, null, true)
  const light = cyl(cradle, 0, 0.33, 0.038, 0.026, 0.014, glow(0xff6319), null, true)
  label(panel, -0.43, -0.353, 0.005, 0.207, 0.042, 'ЛИНИЯ 04', '#572a21')
  cyl(handset, 0, -0.301, 0, 0.017, 0.057, cable)
  for (let i = 0; i < 5; i++) cyl(handset, 0, -0.29 - i * 0.008, 0, 0.021 - i * 0.001, 0.004, resin)
  const anchor = vec(0.128, -0.387, 0.074)
  cyl(cradle, anchor.x, anchor.y, 0.036, 0.022, 0.072, brass, null, true)
  // Two elastic sections meet at a weighted bend. Keep both plugs seated as
  // the receiver lifts and turns. Only the group transforms change each frame.
  const bend = vec(0.045, -0.435, 0.101)
  const up = vec(0, 1, 0)
  const start = vec(0, 0, 0)
  function coil(turns) {
    const g = group(cradle, 0, 0, 0)
    const points = Array.from({ length: turns * 10 + 1 }, (_, i) => {
      const t = i / (turns * 10),
        r = 0.017 * Math.min(1, t * 18, (1 - t) * 18)
      return vec(r * Math.cos(t * tau * turns), t, r * Math.sin(t * tau * turns))
    })
    tube(g, points, 0.0048, cable, false, turns * 12)
    const dir = vec()
    return (a, b) => {
      g.position.copy(a)
      dir.subVectors(b, a)
      g.scale.y = dir.length()
      g.quaternion.setFromUnitVectors(up, dir.normalize())
    }
  }
  const loose = coil(19),
    fixed = coil(16)
  fixed(anchor, bend)
  return (dt, t, ringing, lifted) => {
    const damp = (a, b) => T.MathUtils.damp(a, b, 9, dt)
    light.visible = ringing && Math.sin(t * 9) > 0
    handset.position.z = damp(
      handset.position.z,
      lifted ? 0.299 : 0.133 + (ringing ? 0.003 * Math.sin(t * 36) : 0),
    )
    handset.rotation.z = damp(handset.rotation.z, lifted ? -0.22 : 0)
    handset.rotation.y = damp(handset.rotation.y, lifted ? 0.48 : 0)
    start.set(0, -0.329, 0).applyQuaternion(handset.quaternion).add(handset.position)
    loose(start, bend)
  }
}
// Continuous curved surfaces with a rolled edge, compression around the
// piping and wrinkles that taper away from the seam.
export function operatorChair({ scene, group, footprint, models, box, cyl }) {
  const chair = group(scene, -0.7, 0, -1.42)
  models.chair = chair
  chair.scale.set(.91,1,.91)
  footprint('chair',-.7,-1.42)
  chair.userData.fixedChildren = true
  const swivel = group(chair, 0, 0, 0)
  swivel.userData.fixedChildren = true
  const leather = new T.MeshPhysicalMaterial({
    vertexColors: true,
    bumpMap: grain(512, 225),
    bumpScale: 0.012,
    roughness: 0.55,
    clearcoat: 0.095,
    clearcoatRoughness: 0.5,
  })
  const steel = finish('steel', 0xc4c6bf, [0.33, 0.33], 0.28, 0.75, 0.32)
  const frame = finish('steel', 0x464942, [0.48, 0.61], 0.36, 0.62, 0.48)
  const rubber = new T.MeshStandardMaterial({ color: 0x151613, roughness: 0.7 })
  const piping = new T.MeshStandardMaterial({ color: 0x623421, roughness: 0.38 })
  function cushion(back) {
    const p = group(swivel, 0, back ? 1.044 : 0.494, back ? 0.264 : 0)
    p.rotation.x = back ? 0.105 : -Math.PI / 2
    const width = 0.296,
      height = back ? 0.209 : 0.278,
      depth = back ? 0.054 : 0.068
    const pos = [],
      uv = [],
      rgb = [],
      indices = []
    const power = (n, b) => Math.sign(n) * Math.abs(n) ** b
    const shape = (theta, t) => {
      const r = power(Math.max(0, Math.cos(t)), 0.45)
      const y = height * r * power(Math.sin(theta), 0.53)
      const x = width * r * power(Math.cos(theta), 0.53) * (back ? 1 + (0.045 * y) / height : 1)
      const nx = x / width,
        ny = y / height
      const folds =
        (Math.sin(theta * 37 + 3 * t) + 0.56 * Math.sin(53 * theta + 6 * t)) *
        Math.exp(-t * t * 2.7)
      const d = depth * power(Math.sin(t), 0.67) + 0.0023 * folds
      const sag = (1 - nx * nx) * (1 - ny * ny)
      const z = back ? d - 0.086 * nx * nx + 0.012 * ny * ny : d - 0.021 * sag + 0.007 * ny
      return vec(x, y, z)
    }
    const sides = 96,
      rings = 36
    for (let i = 0; i <= rings; i++) {
      const t = (i / rings - 0.5) * Math.PI
      for (let j = 0; j <= sides; j++) {
        const angle = (j * tau) / sides
        const v = shape(angle, t)
        pos.push(...v.toArray())
        uv.push(v.x * 1.93 + 0.47, v.y * 1.93 + 0.51 + v.z * 0.24)
        const wear =
          Math.exp(-((Math.abs(t) - 0.46) ** 2) * 6) *
          (0.58 + 0.27 * Math.sin(7 * angle) + 0.15 * Math.sin(13 * angle))
        const c = new T.Color(0x773c26).lerp(new T.Color(0xb46a3c), wear * 0.43)
        rgb.push(...c.multiplyScalar(1 + 0.045 * Math.cos(23 * angle) * Math.cos(t)).toArray())
        if (i < rings && j < sides) {
          const a = i * (sides + 1) + j,
            b = a + sides + 1
          indices.push(a, a + 1, b, b, a + 1, b + 1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setIndex(indices)
    for (const [key, data, size] of [
      ['position', pos, 3],
      ['uv', uv, 2],
      ['color', rgb, 3],
    ])
      geo.setAttribute(key, new T.Float32BufferAttribute(data, size))
    geo.computeVertexNormals()
    mesh(p, geo, leather)
    for (const t of [-0.26, 0.26]) {
      const points = Array.from({ length: sides }, (_, i) => shape((i * tau) / sides, t))
      tube(p, points, 0.004, piping, true, 176)
    }
  }
  cushion(true)
  cushion(false)
  for (const [y, r, h, mat] of [
    [0.125, 0.079, 0.09, frame],
    [0.233, 0.051, 0.23, rubber],
    [0.325, 0.039, 0.156, steel],
    [0.398, 0.086, 0.055, frame],
  ]) {
    cyl(chair, 0, y, 0, r, h, mat)
  }
  for (let i = 0; i < 5; i++) {
    const leg = group(chair, 0, 0, 0, (tau * i) / 5)
    leg.userData.fixedChildren = true
    const spoke = soften(box(leg, 0, 0.112, 0.171, 0.061, 0.043, 0.322, frame), 0.012)
    spoke.rotation.x = 0.16
    cyl(leg, 0, 0.087, 0.313, 0.031, 0.048, steel)
    for (const f of [-1, 1]) {
      cyl(leg, f * 0.021, 0.042, 0.32, 0.042, 0.032, rubber).rotation.z = Math.PI / 2
      cyl(leg, f * 0.038, 0.042, 0.32, 0.026, 0.004, frame).rotation.z = Math.PI / 2
      cyl(leg, f * 0.041, 0.042, 0.32, 0.011, 0.005, steel).rotation.z = Math.PI / 2
    }
  }
  soften(box(swivel, 0, 0.416, 0, 0.425, 0.046, 0.388, frame), 0.018)
  for (const f of [-1, 1]) {
    const x = 0.322 * f
    tube(
      swivel,
      [
        vec(0.14 * f, 0.412, 0.12),
        vec(x, 0.439, 0.132),
        vec(x, 0.68, 0.131),
        vec(x, 0.722, 0.097),
        vec(x, 0.722, -0.148),
        vec(x, 0.669, -0.19),
        vec(x, 0.435, -0.136),
        vec(0.14 * f, 0.411, -0.136),
      ],
      0.014,
      steel,
    )
    soften(box(swivel, x, 0.742, -0.022, 0.066, 0.049, 0.356, rubber), 0.023)
    for (const z of [-0.149, 0.102]) cyl(swivel, x, 0.711, z, 0.021, 0.023, frame)
  }
  // Bent spring-steel back support, adjustment wheel and mounting plate.
  soften(box(swivel, 0, 0.408, 0.206, 0.082, 0.041, 0.203, frame), 0.009)
  soften(box(swivel, 0, 0.719, 0.324, 0.078, 0.678, 0.034, frame), 0.009).rotation.x = 0.084
  soften(box(swivel, 0, 0.747, 0.343, 0.049, 0.47, 0.008, steel), 0.003).rotation.x = 0.084
  soften(box(swivel, 0, 1.043, 0.339, 0.166, 0.137, 0.056, frame), 0.017)
  for (const x of [-0.061, 0.061])
    for (const y of [0.999, 1.087]) {
      cyl(swivel, x, y, 0.37, 0.009, 0.009, steel, null, true)
      box(swivel, x, y, 0.375, 0.012, 0.002, 0.001, 0x151612).rotation.z = x * 8
    }
  cyl(swivel, 0, 1.043, 0.39, 0.042, 0.053, rubber, null, true)
  cyl(swivel, 0, 1.043, 0.418, 0.025, 0.005, steel, null, true)
  for (let i = 0; i < 20; i++)
    cyl(
      swivel,
      0.041 * Math.cos((i * tau) / 20),
      1.043 + 0.041 * Math.sin((i * tau) / 20),
      0.393,
      0.003,
      0.042,
      rubber,
      null,
      true,
    )
  return swivel
}
