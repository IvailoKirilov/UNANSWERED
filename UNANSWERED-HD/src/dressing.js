import * as T from 'three'
import { finish, soften } from './hd.js'

// Small traces of daily work. Numbers and stamps are printed into the paper,
// never layered over the player's view.
export function setDressing({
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
}) {
  let seed = 341
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const timber = finish('oak', 0xac7651, [1.6, 0.7], 0.52, 0, 0.7)
  const steel = finish('steel', 0x839087, [1, 1], 0.62, 0.45, 0.71)
  const tar = finish('steel', 0x303839, [1.4, 1], 0.36, 0.18, 0.72)
  const copper = new T.MeshStandardMaterial({ color: 0xbe9760, roughness: 0.36, metalness: 0.63 })
  const bevel = (p, x, y, z, w, h, d, m, r = 0.006) =>
    soften(box(p, x, y, z, w, h, d, m), Math.min(w / 3, h / 3, d / 3, r))
  const dark = 0x171813
  function printed(p, x, y, z, w, h, draw, angle = 0, paper = '#d7c8a9') {
    const map = texture(768, Math.round((768 * h) / w), (c, W, H) => {
      c.fillStyle = paper
      c.fillRect(0, 0, W, H)
      draw(c, W, H)
      const g = c.createLinearGradient(0, 0, W, H)
      g.addColorStop(0, '#1c10094d')
      g.addColorStop(0.33, '#fce4b300')
      g.addColorStop(0.67, '#35151017')
      g.addColorStop(1, '#37190568')
      c.fillStyle = g
      c.fillRect(0, 0, W, H)
      for (let i = 0; i < 22000; i++) {
        c.fillStyle = i % 2 ? '#391c1119' : '#fff4d318'
        c.fillRect(rand() * W, rand() * H, 1 + rand() * 2, 1.6)
      }
    })
    map.anisotropy = 8
    const m = box(
      p,
      x,
      y,
      z,
      w,
      h,
      0.002,
      new T.MeshStandardMaterial({ map, roughness: 0.82, bumpMap: map, bumpScale: 0.00015 }),
    )
    m.rotation.z = angle
    return m
  }
  function report(c, W, H) {
    c.fillStyle = '#24201b'
    c.font = 'bold 27px monospace'
    c.fillText('DEPT. OF FIELD SERVICES                  R-04', 39, 65)
    c.fillRect(40, 81, W - 80, 6)
    c.font = 'bold 54px Georgia'
    c.fillText('Night duty order', 40, 158)
    c.font = '22px monospace'
    c.fillText('RESTRICTED   /   RELAY OFFICE    •    DIV. 04', 40, 210)
    c.strokeStyle = '#615a48'
    c.lineWidth = 2
    for (let y = 260; y <= 730; y += 52) c.strokeRect(40, y, 685, 52)
    for (const x of [115, 510, 615]) c.strokeRect(x, 260, 1, 468)
    for (let j = 0; j < 8; j++) {
      const y = 296 + j * 52
      c.font = 'bold 21px monospace'
      c.fillText('0' + (j + 1), 58, y)
      c.fillText(
        [
          'Power check',
          'Relay test',
          'Station inventory',
          'Emergency line',
          'Fan / release test',
          'Sign on / sign off',
          'Crew manifest',
          'Remarks',
        ][j],
        137,
        y,
      )
      if (j < 5) {
        c.fillText('V', 535, y)
        c.fillText(j === 4 ? '—' : 'OK', 650, y)
      }
    }
    c.font = '19px monospace'
    c.fillText('SHIFT SUPERVISOR ____________________', 44, 813)
    c.save()
    c.translate(470, 738)
    c.rotate(-0.25)
    c.strokeStyle = c.fillStyle = '#8c281c'
    c.lineWidth = 6
    c.strokeRect(0, 0, 234, 79)
    c.font = 'bold 39px monospace'
    c.fillText('APPROVED', 21, 54)
    c.restore()
  }
  // Print a different page on the same physical sheet when the era changes.
  const page = printed(sheet, 0, 0.009, 0, 0.399, 0.497, report)
  page.rotation.x = -Math.PI / 2
  const ink = page.material.map
  const ctx = ink.image.getContext('2d')
  const original = ctx.getImageData(0,0,ink.image.width,ink.image.height)
  let lastPage
  function updateSheet(s) {
    const era = s.past || (s.stage >= 8 && !s.ending ? 4 : 0)
    if (era === lastPage) return
    lastPage = era
    ctx.putImageData(original,0,0)
    ctx.fillStyle = '#d4c6a9'
    ctx.fillRect(25,92,710,77)
    ctx.fillStyle = '#302923'
    ctx.font = 'bold 50px Georgia'
    ctx.fillText(['Welcome to Station Four','Night shift · 22 August','Site visit · 06-26','Ventilation · Sector 06','Incident · 23:47'][era],40,151)
    ctx.fillStyle = '#812e20'
    ctx.font = 'bold 38px monospace'
    ctx.fillText(era === 4 ? 'SIGNED    417' : era ? 'VIKTOR' : '17 NOV 1989',50,898)
    if (era === 4) {
      ctx.fillStyle = '#7a221aae'
      ctx.font = 'italic 55px Georgia'
      ctx.fillText('I know you can hear me.',72,563)
    }
    ink.needsUpdate = true
  }
  // The lamp illuminates a well-used writing pad, raised desk lip and coffee ring.
  bevel(N, 0, 0.884, 1.194, 6.014, 0.055, 0.032, timber)
  bevel(N, 0, 0.878, 1.214, 5.97, 0.007, 0.006, copper)
  const pad = finish('steel', 0x493729, [1, 1], 0.43, 0, 0.86)
  bevel(N, -2.047, 0.913, 0.758, 1.23, 0.005, 0.779, pad)
  for (const x of [-2.64, -1.45]) bevel(N, x, 0.916, 0.756, 0.025, 0.005, 0.776, timber)
  const stain = texture(256, 256, (c) => {
    c.strokeStyle = '#37160e36'
    for (let i = 0; i < 28; i++) {
      c.beginPath()
      c.arc(128, 128, 100 + rand() * 12, rand() * 6.28, rand() * 6.28)
      c.stroke()
    }
  })
  const ring = new T.Mesh(
    new T.PlaneGeometry(0.21, 0.21),
    new T.MeshBasicMaterial({ map: stain, transparent: true, depthWrite: false }),
  )
  ring.position.set(-1.126, 0.913, 0.759)
  ring.rotation.x = -Math.PI / 2
  ring.raycast = () => {}
  N.add(ring)
  // Cork board with tacked schedules, dispatch copies, photos and a little date block.
  const board = group(N, -3.11, 1.855, 0.032)
  bevel(board, 0, 0, 0, 1.165, 1.235, 0.065, timber)
  bevel(board, 0, 0, 0.034, 1.095, 1.165, 0.018, finish('wall', 0xb47c4b, [1, 1], 1))
  for (const [x, y, a] of [
    [-0.212, 0.19, 0.085],
    [0.205, 0.11, -0.04],
    [-0.204, -0.235, -0.106],
  ]) {
    printed(board, x, y, 0.054 + (y < 0 ? 0.012 : 0), 0.446, 0.547, report, a)
    cyl(board, x, y + 0.237, 0.077, 0.014, 0.026, 0xb24322, null, true)
  }
  const card = printed(
    board,
    0.201,
    -0.25,
    0.079,
    0.49,
    0.225,
    (c, W, H) => {
      c.fillStyle = '#402411'
      c.font = 'bold 49px monospace'
      c.fillText('NO LONE WORK', 47, 94)
      c.font = '35px monospace'
      c.fillText('CLIMBERS MUST CALL IN', 47, 165)
      c.fillText('BEFORE LEAVING SITE', 47, 223)
    },
    0.073,
    '#e1b254',
  )
  cyl(board, 0.225, -0.16, 0.093, 0.014, 0.024, 0x752513, null, true)
  const calendar = group(N, 3.1, 1.79, 0.069, -0.015)
  bevel(calendar, 0, 0, 0.005, 0.74, 1.012, 0.037, timber)
  printed(
    calendar,
    0,
    0,
    0.026,
    0.713,
    0.978,
    (c, W, H) => {
      c.fillStyle = '#722619'
      c.fillRect(0, 0, W, 170)
      c.fillStyle = '#f0dbad'
      c.font = 'bold 80px Georgia'
      c.fillText('NOVEMBER', 42, 114)
      c.fillStyle = '#292824'
      c.font = 'bold 40px monospace'
      c.fillText('1989       FOREST SERVICE', 52, 252)
      for (let i = 0; i < 35; i++) {
        const x = 42 + (i % 7) * 99,
          y = 309 + Math.floor(i / 7) * 120
        c.strokeStyle = '#544839'
        c.strokeRect(x, y, 99, 120)
        const d = i - 1
        if (d > 0 && d <= 30) {
          c.fillStyle = i % 7 > 4 ? '#a23d26' : '#171a1a'
          c.fillText(String(d).padStart(2, '0'), x + 23, y + 72)
          if (d < 17) {
            c.strokeStyle = '#2c3a4b'
            c.lineWidth = 5
            c.beginPath()
            c.moveTo(x + 6, y + 110)
            c.lineTo(x + 89, y + 12)
            c.stroke()
            c.lineWidth = 1
          }
          if (d === 17) {
            c.strokeStyle = '#a12916'
            c.lineWidth = 9
            c.beginPath()
            c.ellipse(x + 51, y + 55, 52, 47, 0.23, 0, Math.PI * 2)
            c.stroke()
            c.lineWidth = 1
          }
        }
      }
      c.font = 'italic 49px Georgia'
      c.fillText('Viktor   /   Last rota', 50, 994)
    },
    -0.024,
  )
  bevel(calendar, 0, 0.48, 0.034, 0.735, 0.061, 0.045, steel)

  solid(3.345, -2.84, 0.566, 0.54)
  // Milled frame, putty beads and brass latches at each casement.
  for (let i = -2; i < 2; i++) {
    const x = 1.2 * i + 0.6
    for (const sign of [-1, 1]) {
      bevel(N, x + 0.544 * sign, 1.648, 0.119, 0.024, 1.084, 0.034, timber)
      bevel(N, x, 1.652 + 0.533 * sign, 0.122, 1.102, 0.023, 0.032, timber)
    }
    bevel(N, x, 1.149, 0.139, 0.118, 0.053, 0.027, copper)
    bevel(N, x + 0.029, 1.18, 0.16, 0.029, 0.094, 0.035, steel)
  }
  bevel(N, 0, 1.055, 0.128, 5.08, 0.056, 0.285, timber)
  // Brushed rails, a service latch and feedback lamps on the VCR.
  for (const x of [-0.54, 0.54]) bevel(tv, x, 0.031, 0.263, 0.083, 0.05, 0.22, tar)
  bevel(tv, -0.11, 0.115, 0.433, 0.685, 0.018, 0.011, steel)
  for (const x of [0.29, 0.347, 0.404])
    cyl(
      tv,
      x,
      0.151,
      0.41,
      0.009,
      0.023,
      new T.MeshBasicMaterial({ color: x === 0.29 ? 0xff9534 : 0x39402f }),
      null,
      true,
    )
  bevel(radio, -0.02, -0.181, 0.005, 1.216, 0.009, 0.012, copper)
  // Main door. The warning lens sits in a cast-metal cage.
  bevel(S, -1, 2.447, 0.133, 0.698, 0.233, 0.158, tar, 0.04)
  for (const sign of [-1, 1]) {
    bevel(S, -1 + sign * 0.293, 2.46, 0.232, 0.075, 0.183, 0.199, steel, 0.025)
    bevel(S, -1, 2.46 + sign * 0.077, 0.234, 0.528, 0.026, 0.18, steel)
  }
  for (let i = -3; i <= 3; i++)
    wire(
      S,
      [
        [-1 + i * 0.074, 2.372, 0.237],
        [-1 + i * 0.074, 2.396, 0.335],
        [-1 + i * 0.074, 2.529, 0.335],
        [-1 + i * 0.074, 2.548, 0.237],
      ],
      0.006,
      tar,
    )
  for (const y of [2.431, 2.489]) bevel(S, -1, y, 0.34, 0.586, 0.008, 0.012, tar)
  for (const x of [-1.688, -0.293]) bevel(S, x, 1.16, 0.145, 0.074, 2.32, 0.128, steel)
  bevel(S, -0.99, 2.306, 0.154, 1.473, 0.094, 0.163, steel)
  for (const y of [0.23, 0.83, 1.28, 1.97])
    for (const x of [0.123, 1.139]) cyl(door, x, y, 0.102, 0.016, 0.018, copper, null, true)
  bevel(door, 1.115, 1.008, 0.111, 0.112, 0.29, 0.028, steel)
  for (const x of [0.912, 1.069]) bevel(lid, x, 1.099, 0.068, 0.025, 0.367, 0.035, steel)
  bevel(lid, 1, 1.081, 0.087, 0.11, 0.342, 0.051, tar)
  for (const side of [-1, 1]) {
    const x = side * 1.92
    for (let i = 0; i < 3; i++) {
      const xx = x + (i - 1) * 0.142
      wire(
        E,
        [
          [xx, 1.251, 0.211],
          [xx, 1.054, 0.211],
          [xx + 0.068 * side, 0.924, 0.211],
          [xx + 0.068 * side, 0.226, 0.211],
        ],
        0.027,
        steel,
      )
      cyl(E, xx, 1.17, 0.211, 0.042, 0.083, copper)
    }
  }
  for (const wall of [E, W]) {
    for (const sign of [-1, 1]) {
      const x = sign * 1.377
      wire(
        wall,
        [
          [x, 2.864, 0.123],
          [x, 2.627, 0.123],
          [x + sign * 0.136, 2.506, 0.123],
          [x + sign * 0.136, 2.168, 0.123],
        ],
        0.016,
        steel,
      )
      bevel(wall, x + sign * 0.136, 2.17, 0.085, 0.102, 0.127, 0.123, steel)
      bevel(wall, x, 2.723, 0.129, 0.135, 0.134, 0.098, tar, 0.018)
      cyl(wall, x, 2.723, 0.184, 0.044, 0.019, steel, null, true)
    }
  }
  for (const x of [-1.95, 1.95]) {
    for (const side of [-1, 1]) {
      bevel(scene, x + side * 0.702, 2.928, 0, 0.048, 0.118, 0.303, steel)
      bevel(scene, x, 2.926, side * 0.138, 1.435, 0.094, 0.019, steel)
    }
  }
  return updateSheet
}
