import * as T from 'three'
import { soften } from './hd.js'

// All three instruments use a single line selector in the equipment dialog.
export function fittings({ N, S, door, radio, terminal, box, cyl, group, label, screen, wire, models, s }) {
  const black = 0x191c1b, brass = 0xb48c51
  for (let n = 0; n < 3; n++) {
    const phone = group(N, [-2.85,-2.56,-1.59][n], .912, .985)
    models['phone' + (n + 1)] = phone
    phone.userData = { id: 'phone', fixedChildren: true }
    const paint = [black, 0x314b46, 0x79261f][n]
    soften(box(phone, 0,.048,0,.224,.094,.206,paint),.018)
    for (const x of [-.077,.077]) {
      soften(box(phone,x,.111,-.062,.062,.054,.072,paint),.01)
      cyl(phone,x,.143,-.06,.042,.049,black)
    }
    soften(box(phone,0,.162,-.06,.246,.04,.055,black),.018)
    for (let i=0;i<12;i++)
      box(phone,(i%3-1)*.032,.101,.008+.021*Math.floor(i/3),.026,.012,.017,0xdbcda5)
    label(phone,0,.052,.104,.11,.031,['ЦЕНТРАЛА','ПОСТОВЕ','АВАРИЯ'][n],'#572a21')
    const cord = Array.from({length:121}, (_,i) => [
      -.116+.008*Math.cos(i*.8), .15-i*.00105, -.062+i*.001+.008*Math.sin(i*.8)
    ])
    wire(phone,cord,.003,black)
  }
  const keyboard = group(N,-2.62,.93,.62)
  keyboard.userData = { id:'terminal', fixedChildren:true }
  soften(box(keyboard,0,0,0,.42,.032,.17,0x50493c),.01)
  for (let i=0;i<44;i++)
    box(keyboard,(i%11-5)*.034,.022,(Math.floor(i/11)-1.5)*.035,.029,.015,.029,0xcac1a3)
  // Deep CRT shell, separate from the glass and front controls.
  soften(box(terminal,0,0,-.415,1.08,.78,.42,0x445850),.03)
  const socket = group(radio,0,.405,-.03)
  box(socket,-.31,0,0,.39,.14,.08,black)
  label(socket,-.31,0,.042,.36,.115,'☊ + ♩','#572a21')
  cyl(radio,.53,.03,.046,.054,.048,0xc03220,'send',true)
  const housing = group(door,.57,1.13,.09)
  housing.userData.fixedChildren = true
  soften(box(housing,0,0,0,.46,.54,.065,0x253936),.018)
  screen(housing,0,.15,.041,.37,.105,() => s.ending ? 'ОТВОРЕНО' : s.cover ? 'СЕРВИЗ' : 'НЯМА ВРЪЗКА')
  label(housing,0,-.2,.035,.35,.059,'S-4   •   1988','#e1c897','#271f16')
  const cover = group(housing,-.21,.06,.05)
  soften(box(cover,.21,-.105,0,.42,.21,.03,0x546564),.009)
  label(cover,.21,-.105,.016,.32,.067,'СЕРВИЗ','#873e20')
  const knob = group(housing,0,-.05,.05)
  cyl(knob,0,0,0,.084,.05,black,null,true)
  box(knob,0,.04,.026,.014,.07,.005,brass)
  const lamp = cyl(housing,.16,-.05,0,.024,.021,new T.MeshBasicMaterial(),null,true)
  // Rear-wall cable tray with rungs and a clipped signal line.
  for (const y of [2.77,2.88]) box(S,0,y,.12,7.8,.025,.11,black)
  for (let x=-3.85;x<4;x+=.32) box(S,x,2.82,.169,.018,.12,.02,brass)
  return dt => {
    cover.rotation.x = T.MathUtils.damp(cover.rotation.x,s.cover && !s.past ? -1.65 : 0,9,dt)
    knob.rotation.z = (s.selector || 0) * -.33
    lamp.material.color.setHex(s.ending || s.ready ? 0x55ff98 : 0xee4411)
  }
}
