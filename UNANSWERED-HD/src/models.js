import { litSite } from './game.js'
import { finish, soften } from './hd.js'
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
  nodes,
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
    const m = box(p, x, y, z, w, h, d, c)
    if (w !== 1 && Math.min(w, h, d) > 0.009) soften(m, Math.min(0.004, Math.min(w, h, d) * 0.22))
    return detail(p, m)
  }
  function cone(p, x, y, z, top, bottom, h, c, n = 12) {
    const m = block(p, x, y, z, 1, 1, 1, c)
    m.geometry = new T.CylinderGeometry(top, bottom, h, Math.max(32, n))
    return m
  }
  function cap(p, x, y, z, r, d, c, n = 12) {
    const m = cone(p, x, y, z, r, r, d, c, n)
    m.rotation.x = pi / 2
    return m
  }
  function ring(p, x, y, z, r, width, c, n = 24) {
    const m = block(p, x, y, z, 1, 1, 1, c)
    m.geometry = new T.TorusGeometry(r, width, 12, Math.max(64, n))
    return m
  }
  function bar(p, a, b, r, c) {
    const v = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(v)
    const m = cone(p, ...v.addScaledVector(d, 0.5).toArray(), r, r, d.length(), c, 8)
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
    m.userData.effect = true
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
    m.userData.effect = true
    m.raycast = () => {}
    p.add(m)
    return m
  }
  // Laminated housings, stamped rails and screw heads.
  for (const g of Object.values(panels)) {
    if (g === radio) continue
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
  frame(tv, -0.11, 0.1, 0.433, 0.735, 0.111, 0.013, 0x66726c)
  for (let i = 0; i < 6; i++)
    block(tv, 0.303 + i * 0.047, 0.045, 0.422, 0.038, 0.023, 0.032, i === 0 ? rust : chrome)
  for (let i = 0; i < 7; i++)
    block(tv, -0.537, 0.043 + i * 0.019, 0.409, 0.067, 0.007, 0.015, black)
  const tvGlow = flare(tv, -0.13, 0.675, 0.52, 1.64, 1.25, 0x42ffdb, 0.138)
  const coil = []
  for (let i = 0; i < 129; i++) {
    const a = (i * pi) / 4
    coil.push(
      new T.Vector3(
        -.195 - i * .00091,
        .934 + Math.cos(a) * .014,
        1.01 + .075 * Math.sin((i * pi) / 128) + .014 * Math.sin(a),
      ),
    )
  }
  N.add(
    new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(coil), 152, 0.004, 5, false),
      material(black),
    ),
  )
  // Paper clips and pencil, coffee bands, desk edge and tape library.
  block(sheet, 0, 0.012, -0.232, 0.189, 0.018, 0.039, 0x444940)
  block(sheet, 0, 0.024, -0.233, 0.111, 0.012, 0.02, chrome)
  const pencil = group(N, -1.78, .926, .93, -.32)
  pencil.scale.setScalar(.54)
  function pencilSection(z, length, front, rear, color, sides = 6) {
    const piece = block(pencil, 0, 0, z, 1, 1, 1, color)
    piece.geometry = new T.CylinderGeometry(front, rear, length, sides)
    piece.rotation.x = pi / 2
  }
  pencilSection(0, .262, .011, .011, 0xd78c27)
  pencilSection(-.147, .032, .011, .002, 0xe9ba88)
  pencilSection(-.166, .006, .002, .0003, black)
  pencilSection(.142, .022, .0115, .0115, chrome, 24)
  pencilSection(.161, .016, .01, .01, 0x933727, 24)
  for (const y of [.986, .997, 1.026]) {
    const stripe = block(N, -1.23, y, .98, 1, 1, 1, enamel)
    const radius = .045
    stripe.geometry = new T.CylinderGeometry(radius, radius, .009, 64, 1, true)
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
    [1.69, 0.8, .68, .48],
    [-0.44, 0.94, .68, .25],
    [-1.23, 0.98, 0.17, 0.15],
    [-1.26, 0.425, 0.43, 0.43],
    [0.715, 0.805, 0.98, 0.57],
    [2.55, 0.721, 1.11, 0.81],
  ])
    shadowPlane(N, x, 0.913, z, w, d, 0.78, true)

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
  const contour = texture(2048, 1024, (c, w, h) => {
    // Rasterise elevation bands and fine contour lines into a single printed map.
    const print = c.createImageData(w, h)
    let seed = 594
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const { sin, cos } = Math
    for (let y = 0; y < h; y++) {
      const sy = sin(y * 0.009),
        cy = cos(y * 0.016)
      for (let x = 0; x < w; x++) {
        const ridge =
          sin(x * 0.011 + sy) +
          cos(y * 0.011 + x * 0.003) +
          0.31 * sin(x * 0.023 + y * 0.017 + cy) +
          0.11 * sin(x * 0.052 - y * 0.016) +
          0.06 * cos(x * 0.07 + y * 0.043)
        const z = 24 + ridge * 5
        const line = z % 1 < 0.125 ? (z % 5 < 0.125 ? 65 : 32) : 0
        const f = line + ridge * 6 + rand() * 12
        const i = (y * w + x) * 4
        print.data[i] = 48 + f
        print.data[i + 1] = 70 + f * 0.86
        print.data[i + 2] = 58 + f * 0.54
        print.data[i + 3] = 255
      }
    }
    c.putImageData(print, 0, 0)
    c.strokeStyle = '#c9d7bb47'
    c.lineWidth = 2
    for (let i = 0; i < w; i += 128) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i, h)
      c.moveTo(0, i)
      c.lineTo(w, i)
      c.stroke()
    }
    for (let i = 0; i < 1300; i++) {
      const x = rand() * w,
        y = rand() * h
      if (sin(x * 0.02) + cos(y * 0.03) < 0.34) continue
      c.fillStyle = '#182a2399'
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - 7, y + 16)
      c.lineTo(x + 7, y + 16)
      c.fill()
    }
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(708, 0)
    c.bezierCurveTo(1091, 311, 658, 569, 925, 1024)
    c.lineWidth = 20
    c.strokeStyle = '#94b4aa'
    c.stroke()
    c.strokeStyle = '#437e89'
    c.lineWidth = 13
    c.stroke()
    c.beginPath()
    for (let j = 0; j <= 180; j++) {
      const a = (j * pi) / 90,
        r = 167 + 24 * cos(3 * a) + 13 * sin(9 * a) + 6 * cos(23 * a)
      c.lineTo(635 + r * cos(a), 149 + r * 0.76 * sin(a))
    }
    c.closePath()
    c.lineWidth = 6
    c.strokeStyle = '#94b4aa'
    c.stroke()
    c.fillStyle = '#376a74'
    c.fill()
    c.fillStyle = '#e7d5a5'
    c.font = 'bold 30px monospace'
    c.fillText('FRS    /    FOREST SURVEY', 45, 69)
    c.fillText('SHEET 06    •    REV. 1988', 45, h - 46)
    c.fillText('0      1      2 km', w - 360, h - 47)
    for (let j = 0; j < 4; j++) {
      c.fillStyle = j % 2 ? '#20302a' : '#e7d5a5'
      c.fillRect(w - 359 + 63 * j, h - 103, 63, 12)
    }
    c.fillStyle = '#e7d5a5'
    c.fillText('N', w - 102, 66)
    c.beginPath()
    c.moveTo(w - 94, 82)
    c.lineTo(w - 126, 201)
    c.lineTo(w - 94, 172)
    c.lineTo(w - 62, 201)
    c.fill()
  })
  box(
    map,
    0,
    0.048,
    0.001,
    1.744,
    0.855,
    0.002,
    new T.MeshStandardMaterial({
      map: contour,
      emissiveMap: contour,
      emissive: 0xffffff,
      emissiveIntensity: 0.42,
      roughness: 0.7,
    }),
  )
  frame(map, 0, 0.048, 0.005, 1.758, 0.871, 0.011, brass)
  const LEDs = []
  coords.forEach(([x, y], i) => {
    ring(map, x, y, 0.036, 0.088, 0.012, brass)
    LEDs[i] = cyl(nodes[i], 0, 0, 0.046, 0.035, 0.008, green, 'node' + i, true)
  })
  ring(map, -0.66, -0.49, 0.082, 0.086, 0.009, brass)
  // Drive status lights and archive hardware.
  const pulses = []
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.064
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
  // A turned peg carries the wire hook of a wooden hanger.
  cap(S, .26, 2.431, .241, .019, .155, brass)
  cap(S, .26, 2.431, .322, .03, .014, brass)
  for (const a of sides) {
    cap(S, .281 + a*.33, 2.435, .173, .01, .008, brass)
    bar(coat,[0,.477,.047],[a*.211,.353,.047],.019,leather)
  }
  wire(coat, [[0,.46,.047],[0,.618,.047],[.038,.691,.047],
    [.018,.722,.047],[-.021,.72,.047],[-.04,.677,.047]], .006, brass)
  // Rings of vertices follow the shoulders, waist and hem of the hanging jacket.
  const fabric = texture(1024, 1024, (c) => {
    c.fillStyle = '#716449'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 1024; i += 3) {
      c.fillStyle = '#160f0952'
      c.fillRect(i, 0, 1, 1024)
      c.fillStyle = '#ffe0b02c'
      c.fillRect(0, i, 1024, 1)
    }
    for (let i = 0; i < 35000; i++) {
      c.fillStyle = i % 2 ? '#ffebc423' : '#0e0a072b'
      c.fillRect(Math.random() * 1024, Math.random() * 1024, 1 + Math.random() * 5, 1.9)
    }
    // Diagonal twill, with a little fading at the high points of the weave.
    c.strokeStyle = '#e4d7ba22'
    c.lineWidth = 1.4
    c.beginPath()
    for (let i=-1024; i<1024; i+=6) {
      c.moveTo(i,0)
      c.lineTo(i+1024,1024)
    }
    c.stroke()
  })
  fabric.anisotropy = 8
  const cloth = new T.MeshPhysicalMaterial({
    map: fabric,
    bumpMap: fabric,
    bumpScale: 0.0012,
    roughness: 0.91,
    sheen: 0.46,
    sheenColor: 0xb69970,
    side: T.DoubleSide,
  })
  // Cut all pieces from the same material. Each flap and seam follows the
  // underlying cloth so that it stays attached when seen from the side.
  const pieces = []
  function fabricPanel(cols, rows, point, tint = 0xffffff) {
    const geo = new T.PlaneGeometry(1,1,cols,rows)
    const {position,uv} = geo.attributes
    const colors = new Float32Array(position.count*3)
    const dye = new T.Color(tint)
    for (let i=0; i<position.count; i++) {
      const u = uv.getX(i), t = 1-uv.getY(i)
      const [x,y,z] = point(u,t)
      position.setXYZ(i,x,y,z)
      dye.toArray(colors,3*i)
    }
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    geo.computeVertexNormals()
    pieces.push(geo)
  }
  cloth.vertexColors = true
  const bell = (v,width) => Math.exp(-((v/width)**2))
  const widthAt = t => .237 - .126*Math.exp(-t*26) + .022*t
    - .02*bell(t-.56,.14) + .013*bell(t-.17,.09)
  function front(x,y) {
    const t = Math.max(0, (.46-y)/.99)
    const f = x/widthAt(t)
    const seam = .019*bell(Math.abs(f)-.79,.1)
    const folds = .012*Math.sin(32*x + t*4) + .008*Math.cos(53*x-2*t)
    const gathers = .016*Math.sin(46*t+Math.abs(x)*19)*bell(t-.55,.13)
    return (.139 + folds + gathers - seam)*Math.sqrt(Math.max(.02,1-f**4))
  }
  const hem = x => -.519 + .016*Math.sin(x*22) - .013*Math.cos(x*46)
  fabricPanel(96,72,(u,t)=>{
    const a = 2*pi*(u-.5), x = widthAt(t)*Math.sin(a)
    const y = .46 + (hem(x)-.46)*t - .037*Math.cos(a)*Math.exp(-t*21)
    const z = front(x,y)
    return [x,y,Math.cos(a)>0 ? z : -.69*z]
  })
  // Storm placket with edge binding and antique brass snaps.
  fabricPanel(8,60,(u,t)=>{
    const x = (u-.5)*.056 + .003*Math.sin(9*t)
    const y = .315+(hem(x)-.315)*t
    return [x,y,front(x,y)+.006+.004*Math.sin(pi*u)]
  },0xddd8c9)
  for (let i=0;i<6;i++) {
    const y = .254-.139*i
    cap(coat,0,y,front(0,y)+.012,.013,.008,brass)
    cap(coat,0,y,front(0,y)+.017,.006,.003,leather)
  }
  // Standing collar and the dark lining visible at the neck.
  fabricPanel(40,8,(u,t)=>{
    const a = (u-.5)*pi
    return [.118*Math.sin(a),.501-.133*t,-.078*Math.cos(a)+.045]
  },0x847968)
  for (const a of sides) {
    const sleeve = (u,t,extra=0) => {
      const angle = 2*pi*u
      const roll = .009*Math.sin(52*t+2*angle)*bell(t-.6,.18)
        + .006*Math.cos(83*t-angle)*bell(t-.86,.09)
      const r = (.095-.036*t)*Math.min(1,Math.sqrt(t*7)) + roll + extra
      const center = .185 + .142*(1-Math.exp(-5*t)) - .032*t**3
      return [a*center + r*Math.sin(angle),
        .411 - .845*t + .016*a - .023*Math.sin(angle)*a*Math.sin(t*pi),
        .021 + .042*t + .033*bell(t-.55,.19) + r*Math.cos(angle)]
    }
    fabricPanel(44,56,sleeve)
    fabricPanel(44,6,(u,t)=>sleeve(u,.91+t*.096,.005),0xb3aa94)
    for (const t of [.914,.995]) {
      const edge = Array.from({length:25},(_,j)=>sleeve(j/24,t,.006))
      wire(coat,edge,.002,0x423e31)
    }
    const cuff = sleeve(0,.957,.008)
    cap(coat,...cuff,.009,.006,brass)
    fabricPanel(20,16,(u,t)=>{
      const x = a*(.018 + .089*u + .04*t)
      const y = .477 - .045*u - (.194-.084*u)*t
      return [x,y,Math.max(front(x,y)+.007, .138 + .049*Math.sin(t*2.7+.37) - .024*u)]
    },0xccc1aa)
    const seam = Array.from({length:23},(_,i)=>{
      const x = a*(.024+.003*Math.sin(i*.4)), y = .296+(hem(x)-.296)*i/22
      return [x,y,front(x,y)+.008]
    })
    wire(coat,seam,.002,0x443928)
    // Bellows pockets, shaped flaps and a visible fold down the centre.
    for (const [top,h,w] of [[.155,.145,.143],[-.129,.224,.165]]) {
      const patch = (u,t,flap) => {
        const x = a*(.12 + (u-.5)*w*(flap ? 1.04 : 1-.08*t**6))
        const y = top - t*(flap ? .047+.012*Math.sin(pi*u) : h) + .012*Math.abs(u-.5)*t
        const pleat = .008*bell(u-.47,.071)
        const z = front(x,y)+.005+(flap ? .028+.007*t : .015-pleat)*Math.sin(pi*u)**.38
        return [x,y,z]
      }
      fabricPanel(18,16,(u,t)=>patch(u,t,false),0xe5e1d4)
      fabricPanel(18,6,(u,t)=>patch(u,t,true),0xd6cbb5)
      const edge = Array.from({length:17},(_,j)=>patch(j/16,.95,true))
      wire(coat,edge,.0017,0x493d28)
      cap(coat,...patch(.5,.62,true),.009,.008,brass)
    }
  }
  coat.add(new T.Mesh(mergeGeometries(pieces),cloth))
  const ticket = label(coat,.119,.182,front(.119,.182)+.013,.105,.061,'2   /   23 XI','#dac797','#352518')
  ticket.rotation.z = -.1
  const name = label(coat,-.114,.193,0,.131,.042,'VIKTOR','#24271b','#eadbbb',null,20)
  const pos = name.geometry.attributes.position
  for (let i=0;i<pos.count;i++) pos.setZ(i,front(name.position.x+pos.getX(i),name.position.y+pos.getY(i))+.003)
  name.geometry.computeVertexNormals()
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
  const exitLamp = flare(S, -1, 2.634, 0.394, 2.43, 1.285, 0xff3d19, 0.55)
  frame(lid, 0.56, 1.114, 0.033, 1.034, 2.113, 0.016, 0x596f60)
  for (let i = 0; i < 5; i++)
    block(lid, 0.56, 1.901 + i * 0.051, 0.063, 0.542, 0.021, 0.047, 0x748576).rotation.x = 0.487
  label(lid, 0.55, 0.461, 0.031, 0.483, 0.162, '⚡  220 V', '#bc8735', '#181813')
  label(locker, 0, 1.14, 0.578, 0.48, 0.047, 'BUS   /   VHS  II')
  for (let i = 0; i < 3; i++) cone(fuse, 0, -0.054 + i * 0.054, 0, 0.072, 0.072, 0.021, ivory)
  // The scope scale is engraved by the workshop with one set of marks.
  for (const x of [-.425,.425]) ring(panels.scope, x, -.277, .044, .126, .005, chrome)
  for (const side of sides) {
    for (let j = 0; j < 3; j++) {
      const x = side * 0.29,
        y = 0.232 - j * 0.236
      ring(panels.patch, x, y, 0.048, 0.077, 0.006, brass)
      for (let i = 0; i < 24; i++) {
        const a = (i * pi) / 12
        block(
          panels.patch,
          x + 0.064 * Math.sin(a),
          y + 0.064 * Math.cos(a),
          0.071,
          0.003,
          0.008,
          0.003,
          black,
        ).rotation.z = -a
      }
      for (const u of sides)
        cap(panels.patch, side * 0.511 + u * 0.098, y - 0.064, 0.011, 0.008, 0.009, chrome)
    }
    for (let j = 0; j < 14; j++)
      block(panels.patch, side * 0.675, (j - 6.5) * 0.045, 0.009, 0.038, 0.012, 0.008, black)
    for (let j = 0; j < 12; j++)
      block(archive, side * 0.594, 0.245 - 0.013 * j, 0.012, 0.078, 0.007, 0.012, black)
    for (let j = 0; j < 6; j++)
      block(radio, side * 0.605, -0.211 - 0.013 * j, 0.002, 0.033, 0.004, 0.006, chrome)
    for (const g of [first, second, third]) {
      for (let j = 0; j < 18; j++) {
        const a = (j * pi) / 9
        cone(
          g,
          side * 0.118 + 0.017 * Math.cos(a),
          0.051,
          0.017 * Math.sin(a),
          0.0014,
          0.0014,
          0.002,
          black,
        )
      }
      for (let j = 0; j < 16; j++)
        block(g, side * 0.172, 0.039, -0.062 + 0.008 * j, 0.011, 0.003, 0.002, chrome)
      for (const z of [-0.092, 0.092]) cone(g, side * 0.168, 0.041, z, 0.004, 0.004, 0.003, chrome)
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.28
    for (const side of sides) {
      for (const y of [-0.112, 0.15]) cap(bus, x + side * 0.082, y, 0.039, 0.008, 0.008, chrome)
      block(bus, x + side * 0.06, 0.015, 0.048, 0.007, 0.227, 0.006, chrome)
    }
  }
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
  for (const x of [-1.95, 1.95]) flare(scene, x, 2.863, 0, 2.53, 0.633, 0xb7f8ff, 0.09)
  // A worn runner breaks up the floorboards.
  const mat = texture(1024, 1440, (c, w, h) => {
    c.fillStyle = '#38453f'
    c.fillRect(0, 0, w, h)
    function diamond(x, y, r, c1, c2) {
      c.fillStyle = c1
      c.strokeStyle = c2
      c.lineWidth = 7
      c.beginPath()
      for (let j = 0; j < 4; j++) {
        const a = (j * pi) / 2
        for (let k = 0; k < 12; k++) {
          const dx = (k / 12) * r,
            dy = (1 - k / 12) * r
          c.lineTo(x + Math.cos(a) * dx - Math.sin(a) * dy, y + Math.sin(a) * dx + Math.cos(a) * dy)
          c.lineTo(
            x + Math.cos(a) * (dx + r / 12) - Math.sin(a) * dy,
            y + Math.sin(a) * (dx + r / 12) + Math.cos(a) * dy,
          )
        }
      }
      c.closePath()
      c.fill()
      c.stroke()
    }
    const rust = '#804536',
      gold = '#ad8a56',
      ink = '#18282a'
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const x = 313 + 400 * j,
          y = 310 + i * 412
        diamond(x, y, 193, ink, gold)
        diamond(x, y, 163, rust, ink)
        diamond(x, y, 112, ink, gold)
        diamond(x, y, 62, gold, rust)
        diamond(x, y, 28, ink, ink)
      }
    for (let i = 0; i < 6; i++) {
      const a = 10 + i * 15
      c.strokeStyle = [ink, gold, rust, ink, rust, gold][i]
      c.lineWidth = 15
      c.strokeRect(a, a, w - a * 2, h - a * 2)
    }
    for (let x = 45; x < w; x += 62) for (const y of [48, h - 48]) diamond(x, y, 18, ink, gold)
    for (let y = 107; y < h - 87; y += 61)
      for (const x of [48, w - 48]) diamond(x, y, 18, ink, gold)
    for (let j = 0; j < h; j += 3) {
      c.fillStyle = '#160c086b'
      c.fillRect(0, j, w, 1.4)
    }
    for (let j = 0; j < w; j += 3) {
      c.fillStyle = '#e7c68e25'
      c.fillRect(j, 0, 1.5, h)
    }
    for (let i = 0; i < 81000; i++) {
      c.fillStyle = i % 2 ? '#16080255' : '#f3d9ac29'
      c.fillRect(Math.random() * w, Math.random() * h, 8 * Math.random(), Math.random() * 4)
    }
  })
  mat.anisotropy = 8
  box(
    scene,
    0.09,
    0.003,
    -0.141,
    2.61,
    0.011,
    3.494,
    new T.MeshStandardMaterial({ map: mat, bumpMap: mat, bumpScale: 0.0018, roughness: 0.94 }),
  )
  // Combine only fixed local details. Ray tests still hit the enclosing instrument group.
  for (const [parent, meshes] of batch) {
    const pieces = meshes.map((m) => {
      m.updateMatrix()
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      g.applyMatrix4(m.matrix)

      const color = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < color.length; i += 3) m.material.color.toArray(color, i)
      g.setAttribute('color', new T.BufferAttribute(color, 3))
      parent.remove(m)
      return g
    })
    const geometry = mergeGeometries(pieces)
    const mesh = new T.Mesh(
      geometry,
      Object.assign(finish('steel', 0xffffff, [1, 1], 0.38, 0.29, 0.72), {
        vertexColors: true,
        color: new T.Color(2.4, 2.4, 2.4),
      }),
    )
    parent.add(mesh)
  }
  return (t, s) => {
    blades.rotation.z = t * (s.past === 3 ? 0 : 0.91)
    tvGlow.material.opacity = 0.038 + 0.012 * Math.sin(28 * t)
    exitLamp.material.color.setHex(s.ending ? 0x67ffa1 : 0xff3d19)
    exitLamp.material.opacity = 0.1 + 0.042 * Math.sin(3 * t)
    lamps.forEach((v, i) => (v.material = s.sequence.includes(i) ? green : material(black)))
    pulses.forEach(
      (v, i) =>
        (v.material =
          s.archive && !s.past ? green : s.knocks.length > i ? amber : material(black)),
    )
    LEDs.forEach(
      (v, i) =>
        (v.material =
          litSite(s, i) ? amber : material(black)),
    )
  }
}
