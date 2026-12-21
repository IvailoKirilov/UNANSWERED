import * as T from 'three'
import { finish, soften } from './hd.js'

// Each partition has its own local frame. +Z faces the operator.
export function partitions({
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
}) {
  const doors = []
  const mesh = texture(512, 512, (c) => {
    c.fillStyle = '#acc5b943'
    c.fillRect(0, 0, 512, 512)
    c.strokeStyle = '#1723289a'
    c.lineWidth = 1.4
    for (let i = -512; i <= 512; i += 28) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i + 512, 512)
      c.moveTo(i, 512)
      c.lineTo(i + 512, 0)
      c.stroke()
    }
    c.strokeStyle = '#18272935'
    c.lineWidth = 14
    c.strokeRect(0, 0, 512, 512)
  })
  const glazing = new T.MeshStandardMaterial({
    map: mesh,
    transparent: true,
    depthWrite: false,
    roughness: 0.24,
    metalness: 0.22,
  })
  const nickel = finish('steel', 0xd1c8b3, [1, 1], 0.35, 0.72, 0.36)
  for (const sign of [-1, 1]) {
    const id = sign < 0 ? 'recordsDoor' : 'serviceDoor'
    const p = group(scene, sign * 4, 0, 0, (-sign * Math.PI) / 2)
    const paint = finish('steel', sign < 0 ? 0xb58558 : 0x598987, [1, 1], 0.53, 0.21, 0.56)
    const enamel = finish('wall', sign < 0 ? 0x98866e : 0x668782, [1, 1], 0.68)
    p.scale.y = 1.065
    p.userData.fixedChildren = true
    function wall(l, r, b = 0, t = 3.2) {
      const x = (l + r) / 2,
        w = r - l
      for (const f of [-1, 1]) {
        box(p, x, (t + b) / 2, f * 0.135, w, t - b, 0.104, plaster)
        if (b === 0) {
          box(p, x, 0.55, f * 0.192, w, 1.1, 0.014, enamel)
          box(p, x, 1.1, f * 0.202, w, 0.035, 0.025, paint)
          box(p, x, 0.083, f * 0.202, w, 0.166, 0.035, dark)
        }
      }
    }
    wall(-3.5, -2.91)
    wall(-2.91, -1.47, 0, 1.23)
    wall(-2.91, -1.47, 2.13)
    wall(-1.47, 0.24)
    wall(1.68, 3.5)
    wall(0.24, 1.68, 2.31)
    solid(sign * 4, sign * -1.63, 0.44, 3.74)
    solid(sign * 4, sign * 2.59, 0.44, 1.82)
    box(p, -2.19, 1.68, 0, 1.44, 0.9, 0.012, glazing)
    for (const x of [-2.91, -2.19, -1.47]) box(p, x, 1.68, 0, 0.053, 0.91, 0.39, iron)
    for (const y of [1.23, 2.13]) soften(box(p, -2.19, y, 0, 1.56, 0.075, 0.46, paint), 0.008)
    for (const x of [0.24, 1.68]) {
      for (const f of [-1, 1]) soften(box(p, x, 1.16, f * 0.149, 0.084, 2.32, 0.16, paint), 0.007)
    }
    box(p, 0.96, 0.006, 0, 1.44, 0.016, 0.42, nickel)
    for (const z of [-0.08, 0.08]) box(p, 0.96, 0.016, z, 1.44, 0.006, 0.02, dark)
    box(p, 0.96, 2.32, 0, 1.54, 0.12, 0.43, iron)
    for (const f of [-1, 1]) {
      const head = group(p, 0.96, 2.58, f * 0.208, f < 0 ? Math.PI : 0)
      head.userData.fixedChildren = true
      soften(box(head, 0, 0, 0, 1.43, 0.272, 0.052, iron), 0.012)
      label(
        head,
        0,
        0,
        0.027,
        1.36,
        0.222,
        f < 0 ? '04   ОПЕРАТОРСКА' : sign < 0 ? '01   АРХИВ' : '02   СЕРВИЗНО',
        sign < 0 ? '#68391d' : '#134a47',
        '#fff2cc',
      )
      for (const x of [-0.69, 0.69]) cyl(head, x, 0, 0.028, 0.012, 0.008, nickel, null, true)
      box(head, 0, 0.19, 0.037, 0.85, 0.026, 0.067, glow(sign < 0 ? 0xffd095 : 0xc2ece9))
      for (const y of [2.91, 2.98]) cyl(p, 0, y, 0.238 * f, 0.019, 7, iron).rotation.z = Math.PI / 2
      for (let x = -3; x <= 3; x += 1.5) box(p, x, 2.945, 0.233 * f, 0.043, 0.15, 0.062, nickel)
    }
    const leaf = group(p, 0.96, 0, 0)
    leaf.userData = { id, fixedChildren: true }
    for (const x of [-0.56, 0.56]) soften(box(leaf, x, 1.14, 0, 0.31, 2.28, 0.074, paint), 0.009)
    for (const [y, h] of [
      [0.59, 1.18],
      [2.125, 0.31],
    ])
      soften(box(leaf, 0, y, 0, 0.82, h, 0.074, paint), 0.007)
    box(leaf, 0, 1.575, 0, 0.82, 0.79, 0.014, glazing)
    for (const x of [-0.41, 0.41]) box(leaf, x, 1.575, 0, 0.033, 0.82, 0.096, dark)
    for (const y of [1.18, 1.97]) box(leaf, 0, y, 0, 0.85, 0.033, 0.096, dark)
    for (const f of [-1, 1]) {
      soften(box(leaf, 0, 0.155, f * 0.04, 1.34, 0.23, 0.012, nickel), 0.004)
      soften(box(leaf, 0.565, 1.09, f * 0.04, 0.138, 0.42, 0.015, iron), 0.006)
      for (const y of [0.94, 1.24]) cyl(leaf, 0.565, y, f * 0.055, 0.024, 0.044, nickel, null, true)
      cyl(leaf, 0.565, 1.09, f * 0.072, 0.016, 0.33, nickel)
      for (const x of [-0.625, 0.625])
        for (const y of [0.08, 0.23]) cyl(leaf, x, y, f * 0.048, 0.01, 0.006, dark, null, true)
    }
    const centre = sign * leaf.position.x
    const obstacle = [4 * sign - 0.1, 4 * sign + 0.1, centre - .715, centre + .715]
    doors.push({ id, leaf, sign, obstacle, open: false })
  }
  return {
    doors,
    bounds: doors.map((d) => d.obstacle),
    toggle(id, player) {
      const d = doors.find((d) => d.id === id)
      if (
        d.open &&
        Math.abs(player.x - 4 * d.sign) < 0.42 &&
        Math.abs(player.z * d.sign - 0.96) < 1.02
      )
        return false
      d.open = !d.open
      return true
    },
    update(dt, player) {
      for (const d of doors) {
        if (
          player &&
          Math.abs(player.x - 4 * d.sign) < 0.31 &&
          Math.abs(player.z * d.sign - 0.96) < 0.94
        )
          d.open = true
        const x = (d.leaf.position.x = T.MathUtils.damp(
          d.leaf.position.x,
          d.open ? -0.2 : 0.96,
          7,
          dt,
        ))
        d.obstacle[2] = d.sign * x - 0.715
        d.obstacle[3] = d.sign * x + 0.715
      }
    },
  }
}
