import { soften } from './hd.js'
import * as T from 'three'
import { towers } from './game.js'

// Each shoe holds one piece of the recording. The click ID follows the piece
// while its slot changes. The two rows on the label are printed on the same cut.
export function editor(s, { N, panel, group, box, cyl, label, button, screen, green }) {
  const g = panel(N, 'editor', 0.715, 1.124, 0.707, 1.58, 0.98, green)
  g.scale.setScalar(0.36)
  g.rotation.x = -0.26
  const black = 0x191b1a,
    steel = 0x887f6e
  for (const x of [.49, .94]) {
    soften(box(N, x, .922, .704, .097, .02, .129, black), .008)
    cyl(N, x, .944, .7, .031, .03, steel)
  }
  const slot = (i) => (i - 2.5) * 0.229
  const faces = [],
    reels = []
  label(g, 0, 0.378, 0.001, 0.78, 0.073, '06   /   TAPE EDITOR')
  screen(g, 0, 0.237, 0.02, 0.74, 0.116, () =>
    s.past === 2 ? 'SURVEY  /  A' : s.past === 4 ? 'FAULT  /  B' : 'NO MASTER',
  )
  for (const x of [-0.56, 0.56]) {
    const wheel = group(g, x, 0.283, 0.027)
    reels.push(wheel)
    cyl(wheel, 0, 0, 0, 0.144, 0.052, black, null, true)
    cyl(wheel, 0, 0, 0.03, 0.127, 0.016, steel, null, true)
    cyl(wheel, 0, 0, 0.048, 0.036, 0.034, black, null, true)
    for (let j = 0; j < 5; j++) {
      const a = (j * 2 * Math.PI) / 5
      cyl(wheel, 0.082 * Math.cos(a), 0.082 * Math.sin(a), 0.042, 0.031, 0.01, black, null, true)
    }
  }
  box(g, 0, -0.041, 0.018, 1.432, 0.338, 0.036, black)
  for (let i = 0; i < 6; i++) {
    const cut = group(g, slot(s.cuts.indexOf(i)), -0.042, 0.04)
    cut.userData.id = 'cut' + i
    soften(box(cut, 0, 0, 0.016, 0.215, 0.296, 0.032, 0x453731), .009)
    label(cut, 0, 0.067, 0.0326, 0.204, 0.082, towers[i], '#d2bc93', '#251d19')
    const reel = label(
      cut,
      0,
      -0.031,
      0.0326,
      0.204,
      0.079,
      ['FIELD', 'W 02:35', 'FIELD', 'R 02:24', 'FIELD', 'W 02:51'][i],
      '#281b14',
      '#ffc67c',
    )
    const lamp = cyl(cut, 0, -0.115, 0.039, 0.015, 0.012, new T.MeshBasicMaterial(), null, true)
    faces.push({ cut, reel, lamp })
    label(g, slot(i), -0.244, 0.009, 0.12, 0.048, String(i + 1), '#151c19', '#e0ce9f')
  }
  label(g, -0.438, -0.362, 0.009, 0.494, 0.059, 'PICK TWO TO SWAP')
  button(g, 0, -0.36, 0.306, 'JOIN', 'join')
  label(g, 0.438, -0.362, 0.009, 0.494, 0.059, 'W WALL  /  R REC')
  let lifted = -1
  return (dt, t) => {
    const active = s.past === 2 || s.past === 4
    for (const reel of reels) if (active) reel.rotation.z += dt * (s.past === 4 ? 1.9 : -1.9)
    if (s.picked >= 0) lifted = s.picked
    faces.forEach(({ cut, reel, lamp }, i) => {
      const raised = s.picked === i
      // Slide the exchanged piece above the row until the destination clears.
      const dest = slot(s.cuts.indexOf(i))
      const crossing = Math.abs(dest - cut.position.x) > .009
      if (crossing && !raised) cut.position.z = Math.max(cut.position.z, i === lifted ? .152 : .096)
      cut.position.x = T.MathUtils.damp(cut.position.x, dest, 19, dt)
      if (!crossing) cut.position.z = T.MathUtils.damp(cut.position.z, raised ? .103 : .04, 21, dt)
      reel.visible = s.past === 4
      lamp.material.color.setHex(raised ? 0xffb03d : active && s.joined ? 0x72ffd3 : 0x160f0c)
    })
  }
}
