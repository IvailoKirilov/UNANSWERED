import * as T from 'three'
import { soften } from './hd.js'
// Локалната ос +Z на уредите гледа към оператора.
export function wings({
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
  drawer,
}) {
  const paper = 0xd4c59f
  for (const sign of [-1, 1]) {
    const x = sign * 5.8
    box(scene, x, -0.061, 0, 3.63, 0.12, 7, floor)
    box(scene, x, 3.26, 0, 3.63, 0.12, 7, iron)
    for (const side of [-1, 1]) {
      box(scene, x, 1.6, side * 3.55, 3.65, 3.2, 0.1, plaster)
      for (const y of [0.12, 1, 3]) box(scene, x, y, side * 3.44, 3.65, 0.084, 0.085, dark)
      const mid = side * 2.26
      solid(4 * sign, mid, 0.17, 2.52)
      box(scene, 4 * sign, 0.56, mid, 0.14, 1.12, 2.5, green)
      box(scene, 4 * sign, 2.83, mid, 0.14, 0.74, 2.5, iron)
      const glass = new T.MeshPhysicalMaterial({
        color: 0x84b7ab,
        metalness: 0.25,
        roughness: 0.2,
        transparent: true,
        opacity: 0.2,
      })
      box(scene, 4 * sign, 1.79, mid, 0.042, 1.36, 2.5, glass)
      for (const y of [1.13, 2.45]) box(scene, 4 * sign, y, mid, 0.2, 0.08, 2.5, dark)
      for (const z of [1, 1.79, 2.58, 3.4]) box(scene, 4 * sign, 1.6, side * z, 0.16, 3.2, 0.07, dark)
    }
    for (const face of [-1, 1]) {
      const p = group(scene, sign * 4, 2.71, 0, (face * Math.PI) / 2)
      box(p, 0, 0, 0, 2, 0.56, 0.16, iron)
      label(
        p,
        0,
        0,
        0.085,
        1.82,
        0.255,
        face === sign ? 'ОПЕРАТОРСКА' : sign < 0 ? '01   АРХИВ' : '02   СЕРВИЗ',
        '#873e20',
        '#fff3bf',
      )
    }
    for (const z of [-2, 0, 2]) {
      box(scene, x, 3.03, z, 3.6, 0.12, 0.1, dark)
      box(scene, x, 2.953, z, 1.2, 0.038, 0.06, glow(sign < 0 ? 0xffbe6a : 0xb8edff))
    }
  }
  const gold = lamp(scene, -5.7, 2.49, 0.18, 0xffbb75, 7.3, 5.6)
  const cold = lamp(scene, 5.52, 2.53, -0.42, 0x93d9ed, 8.5, 5.8)
  // Количка и телевизор
  const cart = group(scene, -6.42, 0, 0, Math.PI / 2)
  cart.userData.id = 'tv'
  cart.add(tv)
  tv.position.set(0, 0.914, 0)
  tv.rotation.y = 0
  tv.scale.setScalar(1.05)
  for (const y of [0.21, 0.6, 0.87]) soften(box(cart, 0, y, 0, 1.59, 0.08, 1.02, pine), 0.014)
  for (const x of [-0.72, 0.72])
    for (const z of [-0.44, 0.44]) {
      cyl(cart, x, 0.49, z, 0.031, 0.8, iron)
      cyl(cart, x, 0.103, z, 0.103, 0.08, dark, null, true)
    }
  solid(-6.86, 0, 1.9, 1.65)
  const shelves = []
  for (const z of [-2, 2]) {
    const g = group(scene, -6.72, 0, z, Math.PI / 2)
    g.userData.id = 'shelf'
    const rack = group(g, 0, 0, 0)
    shelves.push(rack)
    solid(-7, z, 1.7, 1.89)
    box(g, 0, 1.29, -0.32, 1.95, 2.58, 0.075, green)
    for (const a of [-0.94, 0, 0.94]) box(g, a, 1.29, 0, 0.042, 2.58, 0.68, iron)
    for (let j = 0; j < 6; j++) {
      const y = 0.18 + 0.442 * j
      box(j === 1 ? rack : g, 0, y, 0, 1.96, 0.053, 0.68, iron)
      if (j === 5) continue
      for (let i = 0; i < 16; i++) {
        const x = (i - 7.5) * 0.11,
          h = 0.31 + 0.07 * Math.sin(i * j + 1)
        const b = group(j === 1 ? rack : g, x, y + 0.027 + h / 2, 0.12 + 0.03 * Math.sin(i + z))
        box(b, 0, 0, 0, 0.103, h, 0.345, [0x744137, 0x395955, 0xab956a, 0x283739][(j + i) % 4])
        box(b, 0, 0.05, 0.174, 0.071, 0.11, 0.004, paper)
        cyl(b, 0, -0.074, 0.175, 0.015, 0.008, dark, null, true)
      }
    }
    label(
      g,
      0,
      2.57,
      0.352,
      1.64,
      0.18,
      z < 0 ? '06    /    ПРОТОКОЛИ' : 'S-4    /    СЕРВИЗ',
      '#572a21',
    )
    label(g, 0, 1.07, 0.35, 1.35, 0.09, 'ОПИС    •    1988', '#e1c897', '#231d14')
  }
  const parts = group(scene, 5.66, 0, -3.04)
  parts.userData.id = 'parts'
  solid(5.66, -3, 2.16, 1)
  box(parts, 0, 1.22, 0, 2.13, 2.44, 0.66, green)
  for (const a of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = a * 0.51,
        y = 0.31 + j * 0.442
      soften(box(parts, x, y, 0.36, 0.991, 0.416, 0.062, iron), 0.014)
      box(parts, x, y - 0.08, 0.435, 0.28, 0.04, 0.056, dark)
      label(
        parts,
        x,
        y + 0.05,
        0.394,
        0.43,
        0.09,
        (a < 0 ? 'БЛОК  ' : 'БРАК  ') + '0' + (j + 1),
        '#e1c897',
        '#151713',
      )
    }
  }
  label(parts, 0, 2.57, 0.35, 1.77, 0.16, 'РЕЗЕРВНИ БЛОКОВЕ', '#873e20')
  // Тръби и маслена вана
  for (let i = 0; i < 5; i++) {
    cyl(scene, 4.6 + i * 0.44, 1.56, 3.31, 0.068, 3.12, i % 2 ? dark : green)
    for (const y of [0.3, 1.47, 2.61]) cyl(scene, 4.6 + i * 0.44, y, 3.31, 0.094, 0.1, iron)
  }
  solid(5.5, 3.35, 2.2, 0.38)
  for (const k of ['patch', 'scope']) {
    const p = panels[k]
    label(p, 0, 0.67, 0, 1.49, 0.16, 'РЕЗЕРВ  /  Е + В', '#873e20')
  }
  label(panels.map, 0, 0.84, 0, 1.68, 0.17, 'МАРШРУТИ  /  06', '#873e20')
  // Принтер с контролна лента
  const print = group(scene, 1.69, 0.914, -2.81)
  print.userData.id = 'printer'
  soften(box(print, 0, 0.211, 0, 0.96, 0.41, 0.69, green), 0.034)
  box(print, 0, 0.41, 0, 0.86, 0.04, 0.47, iron)
  cyl(print, 0, 0.52, -0.13, 0.124, 0.74, paper).rotation.z = Math.PI / 2
  const strip = group(print, 0, 0.441, 0.098)
  box(strip, 0, 0, 0, 0.68, 0.007, 0.41, paper)
  for (let i = 0; i < 9; i++)
    box(strip, -0.065, 0.005, i * 0.035 - 0.15, 0.42 + 0.09 * Math.sin(i), 0.004, 0.008, dark)
  const tray = group(print, 0, 0.122, 0.37)
  box(tray, 0, 0, -0.122, 0.85, 0.16, 0.29, green)
  box(tray, 0, 0, 0.05, 0.24, 0.055, 0.05, dark)
  label(print, 0, 0.3, 0.352, 0.67, 0.092, 'ПРИНТЕР  /  04', '#572a21')
  cyl(print, 0.37, 0.31, 0.36, 0.027, 0.02, glow(0xaaff8d), null, true)
  drawer.userData.id = 'paper'
  const bed = group(scene, 3.3, 0, -1.34)
  bed.userData.id = 'bed'
  solid(3.3, -1.34, 0.9, 1.87)
  soften(box(bed, 0, 0.5, 0, 0.84, 0.16, 1.82, 0x788377), 0.065)
  soften(box(bed, 0, 0.655, -0.59, 0.64, 0.164, 0.39, paper), 0.07)
  for (const x of [-0.415, 0.415]) {
    box(bed, x, 0.42, 0, 0.05, 0.053, 1.88, iron)
    for (const z of [-0.8, 0.8]) cyl(bed, x, 0.25, z, 0.033, 0.5, iron)
  }
  box(bed, 0, 0.602, 0.29, 0.26, 0.055, 0.37, 0x743c2e)
  box(bed, 0.04, 0.61, 0.09, 0.08, 0.008, 0.18, paper)
  const dishes = group(scene, -1.27, 0.932, -2.99)
  cyl(dishes, 0, 0, 0, 0.193, 0.038, paper)
  cyl(dishes, 0, 0.024, 0, 0.157, 0.021, 0x904821)
  const chair = group(scene, -0.7, 0, -1.42)
  solid(-0.7, -1.42, 0.64, 0.64)
  const swivel = group(chair, 0, 0, 0)
  cyl(chair, 0, 0.24, 0, 0.053, 0.48, iron)
  for (let i = 0; i < 5; i++) {
    const foot = group(chair, 0, 0, 0, i * Math.PI * 0.4)
    box(foot, 0, 0.082, 0.14, 0.05, 0.045, 0.33, iron)
    cyl(foot, 0, 0.055, 0.285, 0.054, 0.047, dark, null, true)
  }
  soften(box(swivel, 0, 0.5, 0, 0.59, 0.133, 0.55, 0x5f3b2b), 0.05)
  box(swivel, 0, 0.79, 0.29, 0.08, 0.62, 0.042, iron)
  soften(box(swivel, 0, 1.09, 0.25, 0.585, 0.408, 0.118, 0x583625), 0.044)
  const cam = group(scene, 0.75, 2.72, -2.98)
  cam.userData.id = 'camera'
  cam.rotation.x = 0.72
  box(cam, 0, 0, 0, 0.27, 0.25, 0.42, green)
  cyl(cam, 0, 0, 0.24, 0.089, 0.126, dark, null, true)
  cyl(cam, 0, 0, 0.31, 0.063, 0.01, iron, null, true)
  wire(
    scene,
    [
      [0.75, 2.72, -3],
      [0.76, 2.74, -3.38],
      [1.08, 3, -3.39],
    ],
    0.016,
  )
  return (s, t, dt) => {
    s.shelfTime = Math.max(0, (s.shelfTime || 0) - dt)
    for (const rack of shelves)
      rack.position.z = T.MathUtils.damp(rack.position.z, s.shelfTime > 0 ? 0.25 : 0, 10, dt)
    const outage = s.energy <= 40
    gold.intensity = outage ? 2.9 : s.past === 2 ? 11 : 7
    cold.intensity = (outage ? 3.5 : 9) + Math.sin(t * 35) * (s.past === 3 ? 1.8 : 0.13)
    tray.position.z = T.MathUtils.damp(tray.position.z, s.drawer ? 0.652 : 0.37, 9, dt)
    strip.position.z = T.MathUtils.damp(
      strip.position.z,
      s.step === 'sign' || s.ending ? 0.25 : 0.098,
      6,
      dt,
    )
    swivel.rotation.y =
      s.past === 3 ? 0.5 * Math.sin(t * 0.73) : s.unlatched ? 0.17 * Math.sin(t) : 0.47
    dishes.visible = s.past === 3 && s.step !== 'loop' && s.step !== 'friend'
  }
}
