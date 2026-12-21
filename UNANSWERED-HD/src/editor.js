import { soften } from './hd.js'
import * as T from 'three'
import { towers, evidenceMode, timeLabels } from './game.js'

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
  label(g, 0, 0.378, 0.001, 0.78, 0.073, '04   /   МОНТАЖ')
  screen(g, 0, 0.237, 0.02, 0.74, 0.116, () =>
    evidenceMode(s) ? evidenceMode(s) + '  ' + s.marked.length + '/3' : s.sealed ? 'ЗАПЕЧАТАНО' : s.excised && s.past === 3 ? 'CUT' : s.past === 2 ? 'ОГЛЕД  /  A' : (s.stage === 8 && !s.recovered) ? 'ПОВРЕДА  /  B' : 'НЯМА ОРИГИНАЛ',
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
      timeLabels[i],
      '#281b14',
      '#ffc67c',
    )
    const lamp = cyl(cut, 0, -0.115, 0.039, 0.015, 0.012, new T.MeshBasicMaterial(), null, true)
    faces.push({ cut, reel, lamp })
    label(g, slot(i), -0.244, 0.009, 0.12, 0.048, String(i + 1), '#151c19', '#e0ce9f')
  }
  // Keep the alternate legends out of the static panel batch.
  const legends = group(g, 0, 0, 0)
  const swap = label(legends, -0.438, -0.362, 0.009, 0.494, 0.059, 'ИЗБЕРИ ДВЕ')
  button(g, 0, -0.36, 0.306, 'СЪБЕРИ', 'join')
  const times = label(legends, 0.438, -0.362, 0.009, 0.494, 0.059, 'W WALL  /  R REC')
  const mark = label(legends, -0.438, -0.362, 0.009, 0.494, 0.059, 'ОТБЕЛЕЖИ ТРИ')
  const undo = label(legends, 0.438, -0.362, 0.009, 0.494, 0.059, 'ПОВТОРИ ЗА ОТКАЗ')
  let lifted = -1
  return (dt, t) => {
    const evidence = evidenceMode(s)
    swap.visible = times.visible = !evidence && !s.sealed && !(s.past === 3 && s.excised)
    mark.visible = undo.visible = !!evidence
    const active = !!evidence || s.past === 2 || (s.stage === 8 && !s.recovered)
    for (const reel of reels) if (active) reel.rotation.z += dt * ((s.stage === 8 && !s.recovered) ? 1.9 : -1.9)
    if (s.picked >= 0) lifted = s.picked
    faces.forEach(({ cut, reel, lamp }, i) => {
      const raised = evidence ? s.marked.includes(i) : s.picked === i
      // Slide the exchanged piece above the row until the destination clears.
      const dest = slot(s.cuts.indexOf(i))
      const crossing = Math.abs(dest - cut.position.x) > .009
      if (crossing && !raised) cut.position.z = Math.max(cut.position.z, i === lifted ? .152 : .096)
      cut.position.x = T.MathUtils.damp(cut.position.x, dest, 19, dt)
      if (!crossing) cut.position.z = T.MathUtils.damp(cut.position.z, raised ? .103 : .04, 21, dt)
      reel.visible = (s.stage === 8 && !s.recovered)
      lamp.material.color.setHex(raised ? (evidence === 'CUT' ? 0xff3d1a : 0xffb03d) : (s.sealed || (active && s.joined)) ? 0x72ffd3 : 0x160f0c)
    })
  }
}
