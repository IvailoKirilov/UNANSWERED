import { operatorChair } from './operator.js'
import * as T from 'three'
import { finish, soften } from './hd.js'
// Локалната ос +Z на уредите гледа към оператора.
export function wings({
  footprint, models, screen,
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
}) {
  const paper = 0xd4c59f
  for (const sign of [-1, 1]) {
    const x = sign * 6.8
    const paint = finish('wall', sign < 0 ? 0xab8b69 : 0x688887, [2, 0.52], 0.84)
    box(scene, x, -0.061, 0, 5.6, 0.12, 7, floor)
    box(scene, x, 3.26, 0, 5.6, 0.12, 7, plaster)
    for (const side of [-1, 1]) {
      box(scene, x, 1.6, side * 3.56, 5.62, 3.2, 0.12, plaster)
      box(scene, x, 0.55, side * 3.485, 5.59, 1.1, 0.03, paint)
      for (const y of [0.12, 1.1, 3.06]) box(scene, x, y, side * 3.44, 5.6, 0.084, 0.085, dark)
      for (const y of [2.83, 2.91])
        cyl(scene, x, y, side * 3.4, 0.022, 5.6, iron).rotation.z = Math.PI / 2
      for (const dx of [-1.76, 1.76]) {
        box(scene, x + dx, 1.6, side * 3.39, 0.23, 3.2, 0.22, plaster)
        box(scene, x + dx, 0.55, side * 3.38, 0.246, 1.1, 0.24, paint)
      }
    }
    for (const dx of [-1.76, 1.76]) box(scene, x + dx, 3.08, 0, 0.24, 0.24, 7, plaster)
    for (const z of [-1.65, 1.65]) {
      soften(box(scene, x, 3.08, z, 1.69, 0.13, 0.32, iron), 0.018)
      box(scene, x, 3.01, z, 1.62, 0.027, 0.29, 0xbcbaa2)
      const tube = glow(sign < 0 ? 0xffcb8a : 0xb8edff)
      for (const d of [-0.076, 0.076]) {
        cyl(scene, x, 2.958, z + d, 0.023, 1.46, tube).rotation.z = Math.PI / 2
        for (const f of [-1, 1]) box(scene, x + f * 0.737, 2.969, z + d, 0.046, 0.09, 0.069, dark)
      }
    }
  }

  // A low service passage under the pipe chase. Leave the inspection window clear.
  for (const z of [0.16, 1.76]) {
    box(scene, 4.87, 1.33, z, 1.36, 2.66, 0.14, plaster)
    box(scene, 4.87, 0.55, z, 1.36, 1.1, 0.16, green)
    for (const y of [0.08, 1.1, 2.44]) box(scene, 4.87, y, z, 1.36, 0.063, 0.193, iron)
    soften(box(scene, 5.55, 1.28, z, 0.094, 2.56, 0.185, iron), 0.009)
    solid(4.89, z, 1.42, 0.2)
  }
  box(scene, 4.88, 2.87, 0.96, 1.4, 0.66, 1.78, plaster)
  for (const z of [0.29, 1.63])
    cyl(scene, 4.89, 2.47, z, 0.038, 1.38, iron).rotation.z = Math.PI / 2
  box(scene, 4.95, 2.523, 0.96, 0.58, 0.047, 0.16, glow(0xbde2da))
  const gold = lamp(scene, -6.61, 2.49, 0.18, 0xffbb75, 7.3, 5.6)
  const cold = lamp(scene, 6.77, 2.53, -0.42, 0x93d9ed, 8.5, 5.8)
  // Количка и телевизор
  const cart = group(scene, -7.65, 0, 0, Math.PI / 2)
  cart.userData.id = 'tv'
  models.cart = cart
  models.tv = tv
  cart.scale.set(.45,1.08,.55)
  scene.add(tv)
  tv.position.set(-7.65,.982,0)
  tv.rotation.y = Math.PI / 2
  tv.scale.set(.35,.41,.35)
  for (const y of [0.21, 0.6, 0.87]) soften(box(cart, 0, y, 0, 1.59, 0.08, 1.02, pine), 0.014)
  for (const x of [-0.72, 0.72])
    for (const z of [-0.44, 0.44]) {
      cyl(cart, x, 0.49, z, 0.031, 0.8, iron)
      cyl(cart, x, 0.103, z, 0.103, 0.08, dark, null, true)
    }
  footprint('cart',-7.65,0)
  // Кутии за касетите под видеото. Самите записи се вземат от отделните шкафове.
  for (let i=0; i<3; i++) {
    const x = -.48 + i*.48
    soften(box(cart,x,.69,.1,.43,.09,.65,dark),.012)
    label(cart,x,.69,.428,.37,.075,'VHS  /  0'+(i+1),'#dfc99d','#31241b')
  }
  for (let i=0;i<4;i++) box(tv,-.31+.123*i,.041,.409,.092,.03,.024,i===0?0x973b23:iron)
  let plate, folder
  let lowerShelf, shelfBounds, closedEdge
  let glassDoor
  for (const z of [-3.04, 3.04]) {
    const g = group(scene, -6.64, 0, z, z < 0 ? 0 : Math.PI)
    g.userData.id = z < 0 ? 'records' : 'maintenance'
    g.userData.fixedChildren = true
    const rack = group(g, 0, 0, 0)
    rack.userData.fixedChildren = true
    models[g.userData.id] = g
    g.scale.set(.8,.96,.8)
    const bounds = footprint(g.userData.id,-6.64,z)
    if (z > 0) {
      lowerShelf = rack
      shelfBounds = bounds
      closedEdge = bounds[2]
      rack.userData.id = 'shelf'
      plate = group(g,0,.49,.35)
      plate.userData.id = 'plate'
      soften(box(plate,0,0,0,.32,.11,.025,iron),.007)
      label(plate,0,0,.014,.26,.074,'СЕРВИЗ','#572a21')
      // Папката скрива табелката, докато не я преместиш.
      folder = group(g,0,.44,.38)
      folder.userData.id = 'folder'
      box(folder,0,0,0,.44,.31,.022,0xc9a55c)
      label(folder,0,.05,.012,.3,.08,'06 / 1988','#e1c897','#231d14')
    } else {
      const glass = new T.MeshStandardMaterial({transparent:true,opacity:.13,roughness:.22,color:0x9fe5da})
      // Две стъкла на отделни релси. Подвижното остава в габарита на шкафа.
      for (const side of [-1,1]) {
        const pane = group(g,side*.463,1.32,side<0?.36:.4)
        if (side>0) glassDoor = pane
        pane.userData.fixedChildren = true
        box(pane,0,0,0,.93,2.28,.012,glass)
        for (const edge of [-1,1]) {
          box(pane,edge*.46,0,0,.03,2.3,.03,iron)
          box(pane,0,edge*1.14,0,.95,.033,.03,iron)
        }
        box(pane,side*.36,-.12,.025,.04,.32,.05,dark)
      }
      label(glassDoor,0,.16,.012,.55,.13,'06   /   ←','#753828')
    }
    box(g, 0, 1.29, -0.32, 1.95, 2.58, 0.075, green)
    for (const a of [-0.94, 0, 0.94]) box(g, a, 1.29, 0, 0.042, 2.58, 0.68, iron)
    for (let j = 0; j < 6; j++) {
      const y = 0.18 + 0.442 * j
      box(j === 1 ? rack : g, 0, y, 0, 1.96, 0.053, 0.68, iron)
      if (j === 5) continue
      for (let i = 0; i < 16; i++) {
        const x = (i - 7.5) * 0.11,
          h = 0.31 + 0.07 * Math.sin(i * j + 1)
        const b = j === 1 ? rack : g,
          cy = y + 0.027 + h / 2,
          front = 0.285 + 0.025 * Math.sin(i + z)
        box(b, x, cy, front - 0.17, 0.088, h - 0.012, 0.329, 0xb5a889)
        const cover = [0x744137, 0x395955, 0xab956a, 0x283739][(j + i) % 4]
        box(b, x, cy, front, 0.101, h, 0.016, cover)
        for (const side of [-1, 1])
          box(b, x + side * 0.048, cy, front - 0.17, 0.005, h, 0.34, cover)
        box(b, x, cy + 0.05, front + 0.009, 0.071, 0.11, 0.004, paper)
        cyl(b, x, cy - 0.074, front + 0.009, 0.019, 0.005, 0xb6ab8e, null, true)
        cyl(b, x, cy - 0.074, front + 0.012, 0.014, 0.003, dark, null, true)
        for (let l = 0; l < 3; l++)
          box(
            b,
            x,
            cy + 0.075 - l * 0.014,
            front + 0.012,
            0.034 + 0.017 * Math.sin(i + l),
            0.004,
            0.002,
            iron,
          )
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
  const parts = group(scene, 6.65, 0, -3.04)
  parts.userData = { id: 'parts', fixedChildren: true }
  parts.scale.set(.8,.84,.8)
  models.parts = parts
  footprint('parts',6.65,-3)
  box(parts, 0, 1.22, 0, 2.13, 2.44, 0.66, green)
  for (const a of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = a * 0.51,
        y = 0.31 + j * 0.442
      soften(box(parts, x, y, 0.36, 0.991, 0.416, 0.062, a<0?iron:0x603e32), 0.014)
      soften(box(parts, x, y - 0.08, 0.463, 0.28, 0.032, 0.04, dark), 0.012)
      for (const side of [-1, 1]) {
        cyl(parts, x + side * 0.12, y - 0.08, 0.42, 0.019, 0.069, iron, null, true)
        cyl(parts, x + side * 0.12, y - 0.08, 0.485, 0.009, 0.006, 0xaab3a4, null, true)
      }
      soften(box(parts, x, y + 0.05, 0.394, 0.46, 0.115, 0.011, 0x897456), 0.004)
      label(
        parts,
        x,
        y + 0.05,
        0.401,
        0.43,
        0.09,
        (a < 0 ? 'БЛОК  ' : 'БРАК  ') + '0' + (j + 1),
        '#e1c897',
        '#151713',
      )
    }
  }
  for (const side of [-1,1]) {
    box(parts,side*.51,2.48,.31,.99,.24,.05,iron)
    label(parts,side*.51,2.48,.338,.94,.17,side<0?'РЕЗЕРВНИ':'ВЪРНАТИ',side<0?'#304640':'#873e20')
  }
  // Тръби и маслена вана
  for (let i = 0; i < 5; i++) {
    cyl(scene, 5.53 + i * 0.54, 1.56, 3.31, 0.068, 3.12, i % 2 ? dark : green)
    for (const y of [0.3, 1.47, 2.61]) cyl(scene, 5.53 + i * 0.54, y, 3.31, 0.094, 0.1, iron)
    const v = group(scene, 5.53 + i * 0.54, 1.18 + (i % 2) * 0.35, 3.31, Math.PI)
    v.userData.fixedChildren = true
    cyl(v, 0, 0, 0, 0.107, 0.28, green)
    for (const side of [-1, 1]) {
      cyl(v, 0, side * 0.16, 0, 0.138, 0.047, iron)
      for (let j = 0; j < 8; j++)
        cyl(
          v,
          0.116 * Math.cos((j * Math.PI) / 4),
          side * 0.16,
          0.116 * Math.sin((j * Math.PI) / 4),
          0.012,
          0.07,
          0xa59c88,
        )
    }
    cyl(v, 0, 0, 0.118, 0.074, 0.144, green, null, true)
    cyl(v, 0, 0, 0.19, 0.09, 0.035, iron, null, true)
    cyl(v, 0, 0, 0.26, 0.021, 0.156, 0x927655, null, true)
    const wheel = new T.Mesh(
      new T.TorusGeometry(0.137, 0.015, 10, 40),
      new T.MeshStandardMaterial({ color: 0x983722, roughness: 0.48, metalness: 0.35 }),
    )
    wheel.position.z = 0.316
    v.add(wheel)
    for (let j = 0; j < 3; j++)
      cyl(v, 0, 0, 0.316, 0.009, 0.27, 0x983722).rotation.z = (j * Math.PI) / 3
    cyl(v, 0, 0, 0.317, 0.034, 0.048, iron, null, true)
  }
  solid(6.6, 3.11, 2.73, 0.78)
  for (const k of ['patch', 'scope']) {
    const p = panels[k]
    label(p, 0, 0.67, 0, 1.49, 0.16, 'РЕЗЕРВ  /  Е + В', '#873e20')
  }

  // Принтер с контролна лента
  const power = panels.scope
  const supply = {energy:100}
  screen(power,0,-.46,.025,.5,.1,() => 'РЕЗЕРВ '+supply.energy+' / 100')
  const relay = cyl(power,.615,.32,.05,.044,.08,glow(0xffc549),null,true)
  const bay = panels.patch
  box(bay,.43,-.41,.03,.45,.03,.02,dark)
  const slider = group(bay,.22,-.41,.05)
  soften(box(slider,0,0,0,.063,.1,.047,iron))
  const print = group(scene, 1.69, .908, -2.7)
  models.printer = print
  print.scale.set(.55,.65,.55)
  print.userData.id = 'printer'
  soften(box(print, 0, 0.211, 0, 0.96, 0.41, 0.69, green), 0.034)
  print.userData.fixedChildren = true
  soften(box(print, 0, 0.412, 0, 0.86, 0.04, 0.47, iron), 0.012)
  const spindle = group(print, 0, 0.54, -0.136)
  const metal = finish('steel', 0xc6b899, [1, 1], 0.32, 0.54, 0.42)
  for (const side of [-1, 1]) {
    soften(box(print, side * 0.4, 0.47, -0.136, 0.055, 0.23, 0.22, green), 0.021)
    cyl(spindle, side * 0.443, 0, 0, 0.066, 0.059, dark).rotation.z = Math.PI / 2
    cyl(spindle, side * 0.474, 0, 0, 0.044, 0.009, metal).rotation.z = Math.PI / 2
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      cyl(
        spindle,
        side * 0.444,
        0.065 * Math.sin(a),
        0.065 * Math.cos(a),
        0.006,
        0.052,
        iron,
      ).rotation.z = Math.PI / 2
    }
    for (let j = 0; j < 12; j++)
      box(print, side * 0.48, 0.29, 0.12 - j * 0.028, 0.005, 0.109, 0.012, iron)
    soften(box(print, side * 0.381, 0.422, 0.21, 0.057, 0.073, 0.198, green), 0.012)
  }
  for (const side of [-1, 1])
    for (const y of [0.056, 0.338])
      cyl(print, side * 0.434, y, 0.346, 0.012, 0.006, metal, null, true)
  cyl(print, 0, 0.44, 0.28, 0.014, 0.734, metal).rotation.z = Math.PI / 2
  for (const x of [-0.26, 0.26])
    cyl(print, x, 0.44, 0.28, 0.022, 0.053, dark).rotation.z = Math.PI / 2
  cyl(spindle, 0, 0, 0, 0.124, 0.74, paper).rotation.z = Math.PI / 2
  const strip = group(print, 0, 0.441, 0.098)
  box(strip, 0, 0, 0, 0.68, 0.007, 0.41, paper)
  strip.userData.fixedChildren = true
  for (let i = 0; i < 11; i++) {
    for (const x of [-0.317, 0.317]) cyl(strip, x, 0.004, i * 0.036 - 0.18, 0.006, 0.001, iron)
    for (let j = 0; j < 3; j++)
      box(
        strip,
        -0.232 + j * 0.181,
        0.004,
        i * 0.032 - 0.166,
        0.088 + 0.047 * Math.sin(i + j),
        0.001,
        0.005,
        iron,
      )
  }
  const tray = group(print, 0, 0.122, 0.37)
  box(tray, 0, 0, -0.122, 0.85, 0.16, 0.29, green)
  box(tray, 0, 0, 0.05, 0.24, 0.055, 0.05, dark)
  cyl(tray,.31,0,.03,.032,.03,metal,null,true)
  box(tray,.31,0,.046,.006,.03,.004,dark)
  box(print,0,.397,.347,.72,.022,.015,dark)
  box(print,-.401,.365,.36,.025,.115,.025,metal)
  box(print,-.401,.42,.377,.055,.034,.045,dark)
  const curl = new T.Mesh(new T.CylinderGeometry(.076,.076,.68,24,1,true,0,Math.PI/2),
    new T.MeshStandardMaterial({color:paper,side:T.DoubleSide}))
  curl.rotation.z = Math.PI/2
  strip.add(curl)
  curl.position.set(0,-.076,.204)
  label(print, 0, 0.3, 0.352, 0.67, 0.092, 'ПРИНТЕР  /  04', '#572a21')
  cyl(print, 0.37, 0.31, 0.36, 0.027, 0.02, glow(0xaaff8d), null, true)
  const bed = group(scene, 3.3, 0, -1.34)
  bed.userData.id = 'bed'
  models.bed = bed
  bed.scale.x = .79
  footprint('bed',3.3,-1.34)
  soften(box(bed, 0, 0.5, 0, 0.84, 0.16, 1.82, 0x788377), 0.065)
  soften(box(bed, 0, 0.655, -0.59, 0.64, 0.164, 0.39, paper), 0.07)
  for (const x of [-0.415, 0.415]) {
    box(bed, x, 0.42, 0, 0.05, 0.053, 1.88, iron)
    for (const z of [-0.8, 0.8]) cyl(bed, x, 0.25, z, 0.033, 0.5, iron)
  }
  box(bed, 0, 0.602, 0.29, 0.21, 0.055, 0.25, 0x743c2e)
  box(bed, 0.04, 0.61, 0.16, 0.066, 0.003, 0.118, paper)
  const dishes = group(scene,-.82,.929,-3.02)
  dishes.scale.setScalar(.68)
  cyl(dishes, 0, 0, 0, 0.193, 0.038, paper)
  cyl(dishes, 0, 0.024, 0, 0.157, 0.021, 0x904821)
  const swivel = operatorChair({ scene, group, footprint, models, box, cyl })
  // Swivel bracket and weather hood. The CRT viewpoint sits just beyond the lens.
  const mount = group(scene, 0.93, 2.69, -2.68)
  mount.userData = { id: 'camera', fixedChildren: true }
  const enamel = finish('steel', 0xc2b89e, [0.36, 0.63], 0.46, 0.24, 0.53)
  soften(box(mount, 0, 0.487, 0, 0.212, 0.048, 0.208, iron), 0.012)
  cyl(mount, 0, 0.34, 0, 0.033, 0.269, metal)
  cyl(mount, 0, 0.424, 0, 0.058, 0.081, iron)
  soften(box(mount, 0, 0.204, 0, 0.16, 0.062, 0.293, enamel), 0.013)
  for (const f of [-1, 1]) {
    soften(box(mount, 0, 0.078, 0.131 * f, 0.087, 0.257, 0.027, iron), 0.012)
    cyl(mount, 0, 0, 0.132 * f, 0.043, 0.063, metal, null, true)
    cyl(mount, 0, 0, 0.166 * f, 0.026, 0.008, iron, null, true)
    box(mount, 0, 0, 0.171 * f, 0.034, 0.006, 0.003, dark).rotation.z = 0.76
  }
  const cam = group(mount, 0, 0, 0, -Math.PI / 2)
  cam.rotation.order = 'YXZ'
  cam.rotation.x = 0.48
  cam.userData.fixedChildren = true
  soften(box(cam, 0, 0, 0, 0.21, 0.182, 0.427, enamel), 0.018)
  for (const f of [-1, 1]) {
    soften(box(cam, 0, 0, 0.191 * f, 0.218, 0.193, 0.018, iron), 0.005)
    for (let i = 0; i < 8; i++)
      box(cam, 0.106 * f, -0.027, -0.17 + i * 0.013, 0.002, 0.058, 0.007, dark)
    soften(box(cam, 0.112 * f, 0.078, 0.063, 0.012, 0.059, 0.469, enamel), 0.005)
    const plate = group(cam, 0.106 * f, -0.012, 0.108, (f * Math.PI) / 2)
    label(plate, 0, 0, 0, 0.129, 0.036, 'СЕВЕР 04', '#572a21')
  }
  soften(box(cam, 0, 0.105, 0.06, 0.237, 0.019, 0.489, enamel), 0.008)
  soften(box(cam, 0, 0, 0.216, 0.186, 0.157, 0.021, dark), 0.016)
  for (const [z, r, d, m] of [
    [0.244, 0.072, 0.036, iron],
    [0.273, 0.063, 0.034, dark],
    [0.278, 0.065, 0.005, metal],
    [0.295, 0.061, 0.009, iron],
  ]) {
    cyl(cam, 0, 0, z, r, d, m, null, true)
  }
  const lens = new T.Mesh(
    new T.SphereGeometry(0.052, 32, 16),
    new T.MeshPhysicalMaterial({
      color: 0x102336,
      roughness: 0.08,
      metalness: 0.37,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),
  )
  lens.scale.z = 0.29
  lens.position.z = 0.296
  cam.add(lens)
  cyl(cam, -0.072, 0.053, 0.231, 0.008, 0.01, glow(0xff3d19), null, true)
  const eye = group(cam, 0, 0, 0.322)
  models.camera = mount
  eye.name = 'desk-camera'
  wire(
    mount,
    [
      [0.184, 0.102, 0],
      [0.294, 0.158, 0.005],
      [0.317, 0.33, 0.041],
      [0.198, 0.455, 0],
      [0.07, 0.463, 0],
    ],
    0.01,
    dark,
  )

  return (s, t, dt) => {
    glassDoor.position.x = T.MathUtils.damp(glassDoor.position.x, s.readingFiles ? -.4 : .463, 8, dt)
    supply.energy = s.energy
    relay.visible = Math.sin(t*35) > -.85
    slider.position.x = .22 + .042*s.phase
    s.shelfTime = Math.max(0, (s.shelfTime || 0) - dt)
    s.shelfJam = Math.max(0, (s.shelfJam || 0) - dt)
    const out = s.shelfTime > 0 ? 0.25 : s.shelfJam > 0 ? 0.08 : 0
    lowerShelf.position.z = T.MathUtils.damp(lowerShelf.position.z, out, 10, dt)
    plate.position.z = T.MathUtils.damp(plate.position.z, s.plate ? .335 : .35, 24, dt)
    folder.visible = !s.past
    folder.position.x = T.MathUtils.damp(folder.position.x, s.folder ? .62 : 0, 7, dt)
    folder.rotation.z = .07 - folder.position.x * .3
    // Шкафът гледа към -Z. Преместваме само предния ръб на препятствието.
    shelfBounds[2] = closedEdge - lowerShelf.position.z * lowerShelf.parent.scale.z
    const outage = s.energy <= 40
    gold.intensity = outage ? 2.9 : s.past === 2 ? 11 : 7
    cold.intensity = (outage ? 3.5 : 9) + Math.sin(t * 35) * (s.past === 3 ? 1.8 : 0.13)
    tray.position.z = T.MathUtils.damp(tray.position.z, s.drawer && !s.past ? 0.652 : 0.37, 9, dt)
    strip.position.z = T.MathUtils.damp(
      strip.position.z,
      s.step === 'sign' || s.step === 'jobs' || s.ending ? 0.25 : 0.098,
      6,
      dt,
    )
    spindle.rotation.x = -(strip.position.z - 0.098) / 0.124
    swivel.rotation.y =
      s.past === 3 ? 0.5 * Math.sin(t * 0.73) : s.unlatched ? 0.17 * Math.sin(t) : 0.47
    dishes.visible = s.past === 3 && s.step !== 'loop' && s.step !== 'friend'
  }
}
