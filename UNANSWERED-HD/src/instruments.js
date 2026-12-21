import { soften } from './hd.js'
import * as T from 'three'
import { sources, outputs, targetWave } from './game.js'

export function instruments(s, { E, panel, cyl, box, button, group, label, texture, green }) {
  const bay = panel(E, 'patch', 1.92, 1.73, 0.34, 1.49, 1.08, green)
  const scope = panel(E, 'scope', -1.92, 1.73, 0.34, 1.49, 1.08, green)
  const black = 0x141616,
    nickel = 0xb3a38a
  const row = (i) => 0.232 - i * 0.236
  label(bay, 0, 0.427, 0.001, 1.22, 0.095, '04    /    СВЪРЗВАНЕ')
  label(scope, 0, 0.427, 0.001, 1.22, 0.095, '04    /    ФАЗОМЕР')
  button(bay, 0, -0.418, 0.39, 'ПРОВЕРИ', 'check')
  button(scope, 0, -0.305, 0.31, 'ФИКСИРАЙ', 'lock')
  let returnLabel
  const lamps = [],
    cables = [],
    knobs = []
  for (let i = 0; i < 3; i++) {
    for (const side of [-1, 1]) {
      const id = (side < 0 ? 'src' : 'out') + i,
        x = side * 0.29,
        y = row(i)
      const legend = label(
        bay,
        side * 0.511,
        y,
        0.01,
        0.238,
        0.088,
        (side < 0 ? sources : outputs)[i],
        '#182321',
        '#eee4bd',
        id,
      )
      if (id === "out2") returnLabel = legend
      cyl(bay, x, y, 0.026, 0.087, 0.048, black, id, true)
      cyl(bay, x, y, 0.058, 0.068, 0.025, nickel, id, true)
      cyl(bay, x, y, 0.072, 0.045, 0.009, black, id, true)
    }
    lamps.push(
      cyl(bay, -0.29, row(i), 0.079, 0.024, 0.01, new T.MeshBasicMaterial(), 'src' + i, true),
    )
    for (let j = 0; j < 3; j++) {
      const wire = group(bay, 0, 0, 0)
      // Give crossing leads separate depth lanes and leave ПРОВЕРИ unobstructed.
      const z = 0.144 + i * 0.049
      const sag = Math.max(i, j) === 2 ? .035 : .083
      const curve = new T.CatmullRomCurve3(
        [
          [-0.29, row(i), 0.1],
          [-0.245, row(i) - 0.023, z],
          [0, (row(i) + row(j)) / 2 - sag, z + 0.036],
          [0.245, row(j) - 0.023, z],
          [0.29, row(j), 0.1],
        ].map((v) => new T.Vector3(...v)),
      )
      const mat = new T.MeshStandardMaterial({
        color: [0xb86038, 0xcab27a, 0x529e99][i],
        roughness: 0.48,
      })
      const lead = new T.Mesh(new T.TubeGeometry(curve, 48, 0.017, 12, false), mat)
      lead.raycast = () => {}
      wire.add(lead)
      for (const side of [-1, 1]) {
        const id = side < 0 ? 'src' + i : 'out' + j,
          y = row(side < 0 ? i : j)
        cyl(wire, 0.29 * side, y, 0.107, 0.041, 0.07, mat, id, true)
        cyl(wire, 0.29 * side, y, 0.114, 0.044, 0.009, black, id, true)
      }
      cables.push({ wire, i, j })
    }
  }
  for (const [x, id] of [
    [-0.425, 'freq'],
    [0.425, 'phase'],
  ]) {
    const k = group(scope, x, -0.277, 0)
    k.userData.id = id
    k.userData.fixedChildren = true
    cyl(k, 0, 0, 0.028, 0.132, 0.045, nickel, id, true)
    cyl(k, 0, 0, 0.078, 0.11, 0.08, black, id, true)
    for (let i = 0; i < 30; i++) {
      const a = (i * Math.PI) / 15
      cyl(k, 0.109 * Math.cos(a), 0.109 * Math.sin(a), 0.08, 0.007, 0.063, 0x3f433d, id, true)
    }
    box(k, 0, 0.066, 0.122, 0.012, 0.072, 0.01, 0xffd69a, id)
    label(
      scope,
      x,
      -0.46,
      0.01,
      0.32,
      0.067,
      id === 'freq' ? 'ЧЕСТОТА' : 'ФАЗА',
      '#182321',
      '#eee4bd',
      id,
    )
    knobs.push(k)
  }
  const crt = texture(768, 270, () => {})
  soften(box(scope, 0, 0.116, 0.018, 1.288, 0.476, 0.04, black), .016)
  box(scope, 0, 0.116, 0.045, 1.24, 0.434, 0.012, new T.MeshBasicMaterial({ map: crt }))
  let last = ''
  return (dt) => {
    for (const { wire, i, j } of cables) wire.visible = s.patch[i] === j
    returnLabel.visible = !!s.past || s.locked
    lamps.forEach((lamp, i) => lamp.material.color.setHex(s.plug === i ? 0xffbe5b : 0x0b1614))
    knobs.forEach(
      (k, i) =>
        (k.rotation.z = T.MathUtils.damp(
          k.rotation.z,
          -Math.PI * 2 * (i ? s.phase / 8 : (s.freq - 1) / 6),
          18,
          dt,
        )),
    )
    const [f, p] = targetWave(s)
    const cancel = s.past === 3,
      blind = s.stage === 10
    const status = [cancel, blind, f, s.freq, s.phase, s.checked, s.aligned].join()
    if (status === last) return
    last = status
    const c = crt.image.getContext('2d')
    c.fillStyle = '#061d1a'
    c.fillRect(0, 0, 768, 270)
    c.fillStyle = '#234138'
    for (let x = 0; x < 768; x += 32) c.fillRect(x, 0, 1, 270)
    for (let y = 7; y < 270; y += 32) c.fillRect(0, y, 768, 1)
    c.font = 'bold 24px monospace'
    c.fillStyle = '#9fffd6'
    c.fillText(
      !s.checked
        ? 'ОЧАКВА ВРЪЗКА'
        : s.aligned
          ? 'СВЪРЗАНО'
          : blind
            ? 'NO REF     ЧЕСТОТА ' + s.freq + '    ФАЗА ' + s.phase
            : cancel
              ? 'NULL   /   CANCEL ECHO'
              : 'REF     /     INPUT',
      20,
      32,
    )
    for (const [a, b, color, width] of [
      [f, cancel ? p + 4 : p, '#68ffbf', 9],
      [s.freq, s.phase, '#ffb35a', 4],
    ]) {
      if (blind && width === 9 && !s.aligned) continue
      c.strokeStyle = c.shadowColor = color
      c.shadowBlur = 10
      c.lineWidth = width
      c.beginPath()
      for (let x = 0; x < 768; x++)
        c.lineTo(x, 144 + (s.checked ? 82 * Math.sin(Math.PI * 2 * ((a * x) / 768 + b / 8)) : 0))
      c.stroke()
    }
    c.shadowBlur = 0
    crt.needsUpdate = true
  }
}
