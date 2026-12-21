import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { finish } from './hd.js'

// All dimensions are local metres. Batch only fixed parts with the same finish.
// The drawer, knobs and hands retain their own transforms and ray targets.
export function workshop({ group, label, texture }) {
  const pi = Math.PI,
    sides = [-1, 1]
  const black = 0x171c1b,
    charcoal = 0x29302e,
    jade = 0x425952,
    ivory = 0xede0be,
    brass = 0xcb9b55,
    nickel = 0xb6b8aa,
    red = 0xb44424,
    walnut = 0xc18a57
  let seed = 903
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const scratch = texture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#cacaca'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 58000; i++) {
      c.fillStyle = i % 2 ? '#ffffff42' : '#170c061e'
      c.fillRect(random() * w, random() * h, random() * 2.2, random() * 2.4)
    }
    for (let i = 0; i < 1600; i++) {
      const x = random() * w,
        y = random() * h
      c.strokeStyle = i % 3 ? '#1f110823' : '#fff9dd62'
      c.lineWidth = random() * 1.8
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + random() ** 3 * 95, y + random() * 9 - 4)
      c.stroke()
    }
  })
  scratch.wrapS = scratch.wrapT = T.RepeatWrapping
  const paint = finish('steel', 0xffffff, [1, 1], 0.43, 0.23, 0.69)
  paint.color.setScalar(2.3)
  const wood = finish('oak', 0xffffff, [1, 1], 0.45, 0.02, 0.57)
  wood.color.setScalar(1.75)
  const alloy = new T.MeshStandardMaterial({
    metalness: 0.67,
    roughness: 0.55,
    roughnessMap: scratch,
    bumpMap: scratch,
    bumpScale: 0.00025,
  })
  const resin = new T.MeshStandardMaterial({
    roughness: 0.72,
    roughnessMap: scratch,
    bumpMap: scratch,
    bumpScale: 0.00022,
  })
  const card = new T.MeshStandardMaterial({ roughness: 0.88, bumpMap: scratch, bumpScale: 0.0002 })
  const bulb = new T.MeshBasicMaterial({ color: new T.Color(4, 4, 4) })
  const batches = new Map()
  function part(p, g, x, y, z, color, mat = paint) {
    const origin = new T.Object3D()
    origin.position.set(x, y, z)
    if (!batches.has(p)) batches.set(p, new Map())
    const row = batches.get(p)
    if (!row.has(mat)) row.set(mat, [])
    row.get(mat).push({ g, origin, color })
    return origin
  }
  function slab(p, x, y, z, w, h, d, c, mat = paint, r = 0.005) {
    const bevel = Math.min(r, w * 0.38, h * 0.38, d * 0.38)
    return part(
      p,
      bevel > 0.0014 ? new RoundedBoxGeometry(w, h, d, 2, bevel) : new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
      c,
      mat,
    )
  }
  function disc(p, x, y, z, r, d, c, mat = alloy, front = true, count = 40) {
    const o = part(p, new T.CylinderGeometry(r, r, d, count), x, y, z, c, mat)
    if (front) o.rotation.x = pi / 2
    return o
  }
  function ring(p, x, y, z, r, t, c, mat = alloy) {
    return part(p, new T.TorusGeometry(r, t, 8, 64), x, y, z, c, mat)
  }
  function pipe(p, points, r, c, mat = alloy, segments = Math.max(8, points.length * 5), sides = 10) {
    const curve = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
    return part(
      p,
      new T.TubeGeometry(curve, segments, r, sides, false),
      0,
      0,
      0,
      c,
      mat,
    )
  }
  function screw(p, x, y, z, r = 0.008) {
    disc(p, x, y, z, r, 0.004, nickel, alloy, true, 12)
    slab(p, x, y, z + 0.0026, r * 1.41, 0.002, 0.001, black, resin).rotation.z = random() * pi
  }
  function rail(p, x, y, z, w, h, t, c, mat = alloy) {
    for (const a of sides) {
      slab(p, x + (a * (w - t)) / 2, y, z, t, h, t, c, mat)
      slab(p, x, y + (a * (h - t)) / 2, z, w - 2 * t, t, t, c, mat)
    }
  }
  function bake() {
    for (const [parent, materials] of batches) {
      for (const [mat, parts] of materials) {
        mat.vertexColors = true
        const pieces = parts.map(({ g, origin, color }) => {
          const geo = g.index ? g.toNonIndexed() : g
          origin.updateMatrix()
          const { normal, position, uv } = geo.attributes
          const tint = new T.Color(color).toArray()
          const rgb = new Float32Array(position.count * 3)
          const shift = random()
          for (let i = 0; i < position.count; i++) {
            const edge =
              1 -
              Math.max(Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i)))
            const wear = mat === paint ? Math.min(0.38, edge * (0.5 + random())) : 0
            for (let k = 0; k < 3; k++) rgb[3 * i + k] = tint[k] * (1 - wear) + wear * 0.36
          }
          geo.applyMatrix4(origin.matrix)
          // Project grain in object space so bolts and drawer faces share a physical scale.
          for (let i = 0; i < uv.count; i++) {
            const nx = Math.abs(normal.getX(i)),
              ny = Math.abs(normal.getY(i))
            const x = position.getX(i),
              y = position.getY(i),
              z = position.getZ(i)
            uv.setXY(
              i,
              shift + (nx > 0.65 ? z : x) * 0.94,
              (ny > 0.65 ? z : y) * 0.94 + shift * 0.7,
            )
          }
          geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
          return geo
        })
        const merged = mergeGeometries(pieces)
        const mesh = new T.Mesh(merged, mat)
        mesh.name = parent.name + ' / machined parts'
        parent.add(mesh)
      }
    }
    batches.clear()
  }
  function face(p, x, y, z, w, h, draw, light = 0) {
    const map = texture(1024, Math.round((1024 * h) / w), (c, W, H) => {
      draw(c, W, H)
      for (let i = 0; i < 12000; i++) {
        c.fillStyle = i % 2 ? '#170e061a' : '#ffe6b71c'
        c.fillRect(random() * W, random() * H, random() * 2, random() * 2)
      }
    })
    map.anisotropy = 8
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: 0xffffff,
        emissiveIntensity: light,
        roughness: 0.54,
      }),
    )
    m.position.set(x, y, z)
    p.add(m)
    return m
  }
  function knob(p, x, y, z, r, grip = black) {
    disc(p, x, y, z, r * 1.13, 0.02, black, resin)
    disc(p, x, y, z + 0.018, r, 0.041, grip, resin)
    for (let j = 0; j < 36; j++) {
      const a = (j * pi) / 18
      slab(
        p,
        x + Math.sin(a) * r,
        y + Math.cos(a) * r,
        z + 0.025,
        r * 0.061,
        r * 0.083,
        0.035,
        charcoal,
        resin,
        0.001,
      ).rotation.z = -a
    }
    disc(p, x, y, z + 0.042, r * 0.81, 0.009, nickel)
    disc(p, x, y, z + 0.049, r * 0.75, 0.009, grip, resin)
    ring(p, x, y, z + 0.056, r * 0.57, 0.0017, brass)
    slab(p, x, y + r * 0.73, z + 0.056, r * 0.092, r * 0.43, 0.005, ivory, card)
  }
  function dial(p, x, y, z, r) {
    for (let j = -10; j <= 10; j++) {
      const a = j * 0.22
      slab(
        p,
        x + r * Math.sin(a),
        y + r * Math.cos(a),
        z,
        0.0028,
        j % 5 ? 0.009 : 0.017,
        0.002,
        ivory,
        card,
      ).rotation.z = -a
    }
  }
  function receiver(radio) {
    radio.name = 'Northline R8'
    slab(radio, 0, 0.074, -0.327, 1.29, 0.516, 0.625, jade, paint, 0.034)
    slab(radio, 0, 0.076, -0.023, 1.265, 0.488, 0.047, nickel, alloy, 0.02)
    slab(radio, 0, 0.076, -0.006, 1.235, 0.458, 0.026, 0x35433e, paint, 0.014)
    for (const a of sides) {
      for (const b of sides) screw(radio, 0.587 * a, 0.075 + 0.192 * b, 0.011, 0.011)
      const x = 0.566 * a
      pipe(
        radio,
        [
          [x, -0.088, 0.009],
          [x, -0.081, 0.066],
          [x, -0.052, 0.085],
          [x, 0.206, 0.085],
          [x, 0.24, 0.062],
          [x, 0.24, 0.009],
        ],
        0.014,
        nickel,
      )
      for (const y of [-0.088, 0.24]) disc(radio, x, y, 0.015, 0.025, 0.02, black)
    }
    for (let i = 0; i < 14; i++)
      slab(radio, -0.323, 0.333, -0.068 - i * 0.034, 0.45, 0.004, 0.013, black, resin)
    // Backlit dial scale, two independently printed meter faces and a tuning flywheel.
    const scale = group(radio, -0.153, 0.209, 0.017)
    scale.userData.id = 'tune'
    slab(scale, 0, 0, 0, 0.536, 0.139, 0.028, black, resin, 0.013)
    rail(scale, 0, 0, 0.017, 0.508, 0.113, 0.009, brass)
    face(
      scale,
      0,
      0,
      0.021,
      0.49,
      0.096,
      (c, W, H) => {
        const g = c.createLinearGradient(0, 0, W, 0)
        g.addColorStop(0, '#81512b')
        g.addColorStop(0.47, '#ffe5a0')
        g.addColorStop(1, '#b17438')
        c.fillStyle = g
        c.fillRect(0, 0, W, H)
        c.fillStyle = '#302018'
        c.font = 'bold 66px monospace'
        c.textAlign = 'center'
        for (let i = 0; i < 8; i++) c.fillText('ABCDEFGH'[i], 64 + 128 * i, 77)
        for (let i = 0; i < 64; i++) c.fillRect(16 * i, 100, 4, i % 8 ? 22 : 47)
        c.fillRect(0, 147, W, 5)
        c.fillStyle = '#72200f'
        c.font = 'bold 24px monospace'
        c.fillText('ДЪЛГИ ВЪЛНИ    •    8 КАНАЛА', 512, 188)
      },
      0.37,
    )
    const needle = group(scale, -0.214, 0, 0.026)
    slab(needle, 0, 0, 0, 0.005, 0.095, 0.003, 0xc22315, card)
    const knobGroup = group(radio, -0.154, -0.014, 0.016)
    knobGroup.userData.id = 'tune'
    knob(knobGroup, 0, 0, 0, 0.095)
    for (const x of [-0.419, 0.108]) {
      dial(radio, x, -0.021, 0.011, 0.08)
      knob(radio, x, -0.021, 0.017, 0.056)
    }
    label(radio, -0.42, -0.123, 0.013, 0.126, 0.032, 'УСИЛВАНЕ')
    label(radio, 0.108, -0.123, 0.013, 0.125, 0.032, 'ОБХВАТ')
    for (let j = 0; j < 15; j++)
      slab(radio, 0.353, -0.104 + 0.012 * j, 0.009, 0.251, 0.007, 0.01, black, resin)
    slab(radio, 0.282, 0.197, 0.016, 0.32, 0.151, 0.033, black, resin, 0.012)
    face(
      radio,
      0.282,
      0.199,
      0.034,
      0.291,
      0.122,
      (c, W, H) => {
        c.fillStyle = '#e3d4a9'
        c.fillRect(0, 0, W, H)
        for (let j = -20; j <= 20; j++) {
          const a = j * 0.031
          c.save()
          c.translate(W / 2, 814)
          c.rotate(a)
          c.fillStyle = j > 10 ? '#a2220a' : '#291e16'
          c.fillRect(-3, -752, 6, j % 5 ? 32 : 68)
          if (j % 5 === 0) {
            c.textAlign = 'center'
            c.font = 'bold 37px monospace'
            c.fillText(j + 20, 0, -631)
          }
          c.restore()
        }
        c.fillStyle = '#31231b'
        c.font = 'bold 44px monospace'
        c.textAlign = 'center'
        c.fillText('СИГНАЛ   /   dB', 512, 340)
      },
      0.31,
    )
    // The signal meter pivots independently of the horizontal tuning scale.
    const meter = group(radio, .282, .144, .037)
    slab(meter, 0, .051, 0, .006, .102, .003, red, card)
    disc(radio, 0.484, 0.227, 0.026, 0.029, 0.035, nickel)
    disc(radio, 0.484, 0.227, 0.046, 0.021, 0.015, 0xff461d, bulb)
    label(radio, 0.48, 0.156, 0.014, 0.066, 0.029, 'RX')
    for (let i = 0; i < 3; i++) {
      disc(radio, -0.489, 0.154 + 0.045 * i, 0.018, 0.018, 0.025, brass)
      disc(radio, -0.489, 0.154 + 0.045 * i, 0.034, 0.011, 0.016, black)
    }
    label(radio, -0.329, 0.407, -0.168, 0.449, 0.057, 'NORTHLINE    /    R–8', '#192522', '#f1cd8d')
    slab(radio, -0.329, 0.393, -0.214, 0.491, 0.108, 0.076, jade, paint, 0.012)
    // Cast desk stand with a pivoting broadcast capsule and a ribbed grille.
    const mic = group(radio, .825, -.335, -.126, -.23)
    mic.name = 'Broadcast stand'
    const shell = 0xb9b8a5
    function turned(parent, profile, tint, finish) {
      const curve = profile.map(([r,y]) => new T.Vector2(r,y))
      return part(parent, new T.LatheGeometry(curve,48), 0,0,0,tint,finish)
    }
    disc(mic, 0, .009, 0, .133, .018, black, resin, false)
    turned(mic, [[.135,.018],[.134,.034],[.126,.045],[.1,.059],[.054,.067],
      [.048,.078],[.047,.096],[0,.096]], jade, paint)
    for (const [y,r] of [[.023,.135],[.09,.048],[.218,.031],[.435,.027]])
      ring(mic,0,y,0,r,.004,brass).rotation.x = pi/2
    disc(mic,0,.151,0,.032,.126,black,resin,false)
    disc(mic,0,.33,0,.021,.238,shell,alloy,false)
    for (let j=0;j<9;j++)
      ring(mic,0,.106+j*.012,0,.033,.004,black,resin).rotation.x = pi/2
    const head = group(mic,0,.63,0)
    head.name = 'Microphone'
    head.rotation.x = -.19
    // The cross-section tapers into the grille shoulders at both ends.
    const profile = [[0,-.153],[.043,-.151],[.073,-.141],[.097,-.119],[.11,-.086],
      [.113,0],[.11,.086],[.097,.119],[.073,.141],[.043,.151],[0,.153]]
    turned(head,profile,black,resin).scale.z = .76
    for (const a of sides) {
      pipe(mic, [[0,.449,0],[a*.097,.469,0],[a*.137,.503,0],[a*.142,.63,0]],.014,shell)
      for (const [x,r,d,c] of [[.124,.029,.037,black],[.146,.035,.017,shell],[.16,.021,.014,brass]])
        disc(mic,a*x,.63,0,r,d,c).rotation.z = pi/2
      slab(mic,a*.168,.63,0,.002,.006,.029,black,resin).rotation.x = .55
      const cap = group(head,0,a*.12,0)
      if (a<0) cap.rotation.x = pi
      turned(cap, [[.101,0],[.091,.013],[.073,.025],[.046,.034],[0,.037]],shell,alloy).scale.z = .77
    }
    for (let j=-7;j<=7;j++) {
      const y = j*.016, radius = .117 - .013*Math.pow(j/7,4)
      // Elliptical bars wrap around both faces of the dark acoustic screen.
      const rib = part(head,new T.TorusGeometry(radius,.0048,6,40),0,y,0,shell,alloy)
      rib.rotation.x = pi/2
      rib.scale.y = .77
    }
    for (let i=-12;i<=12;i++) {
      const x = i*.0076
      pipe(head,[-.115,-.086,0,.086,.115].map(y=>{
        const r = .113 - .015*Math.pow(y/.115,4)
        return [x,y,.76*Math.sqrt(r*r-x*x)]
      }),.00145,0x535550,alloy,10,5)
    }
    pipe(head,[[0,-.127,.075],[0,-.081,.089],[0,0,.092],[0,.081,.089],[0,.127,.075]],.009,brass)
    disc(head,0,-.048,.095,.025,.01,brass)
    disc(head,0,-.048,.101,.019,.005,jade,paint)
    for (const a of [-1,0,1]) slab(head,a*.008,-.048,.105,.003,a ? .012 : .024,.002,ivory,card)
    pipe(
      mic,
      [
        [.107, .031, .056],
        [.166, .022, .068],
        [.244, .023, .087],
        [.252, .077, .114],
      ],
      0.013,
      black,
      resin,
    )
    return { knob: knobGroup, needle, meter }
  }

  function television(p) {
    p.name = 'Northline CV-14'
    slab(p, 0, 0.733, -0.059, 1.343, 1.039, 0.743, walnut, wood, 0.049)
    slab(p, 0, 0.745, -0.458, 1.19, 0.875, 0.179, black, resin, 0.077)
    slab(p, 0, 0.74, 0.305, 1.302, 0.992, 0.073, charcoal, resin, 0.034)
    slab(p, -0.14, 0.774, 0.34, 0.958, 0.762, 0.066, black, resin, 0.031)
    rail(p, -0.14, 0.774, 0.375, 0.913, 0.715, 0.018, nickel)
    rail(p, -0.14, 0.774, 0.377, 0.872, 0.679, 0.033, 0x353934, resin)
    slab(p, 0.485, 0.744, 0.345, 0.268, 0.916, 0.042, 0x504539, paint, 0.016)
    for (let j = 0; j < 26; j++)
      slab(p, 0.484, 0.805 + j * 0.013, 0.369, 0.211, 0.007, 0.01, black, resin, 0.002)
    for (const y of [0.465, 0.681]) {
      dial(p, 0.482, y, 0.367, 0.094)
      knob(p, 0.482, y, 0.379, 0.069)
    }
    for (const a of sides) {
      for (let j = 0; j < 23; j++) {
        slab(p, a * 0.672, 0.959, -0.317 + j * 0.02, 0.004, 0.279, 0.01, black, resin, 0.001)
        slab(p, a * 0.331, 1.253, -0.307 + j * 0.016, 0.482, 0.004, 0.009, black, resin, 0.001)
      }
      for (const y of [0.312, 1.168]) screw(p, 0.484 + 0.098 * a, y, 0.368)
      slab(p, 0.45 * a, 0.212, 0, 0.198, 0.033, 0.631, black, resin)
    }
    label(p, -0.153, 0.319, 0.347, 0.345, 0.048, 'N O R T H L I N E', '#201c17', '#e9c995')
    label(p, 0.484, 0.336, 0.37, 0.143, 0.036, 'CV • 14')
    disc(p, 0.225, 0.319, 0.35, 0.013, 0.018, red, bulb)
    for (let j = 0; j < 4; j++)
      slab(p, -0.521 + j * 0.051, 0.318, 0.355, 0.043, 0.037, 0.048, j === 0 ? red : nickel, alloy)
  }
  function timepiece(p) {
    const y = 0.153
    disc(p, 0, y, 0.048, 0.464, 0.107, jade, paint, true, 96)
    ring(p, 0, y, 0.097, 0.443, 0.022, nickel)
    ring(p, 0, y, 0.103, 0.415, 0.013, brass)
    disc(p, 0, y, 0.108, 0.41, 0.014, ivory, card, true, 96)
    const mesh = face(
      p,
      0,
      y,
      0.117,
      0.82,
      0.82,
      (c, W, H) => {
        const g = c.createRadialGradient(512, 512, 80, 512, 512, 512)
        g.addColorStop(0, '#fff6d8')
        g.addColorStop(0.89, '#e3d8b7')
        g.addColorStop(1, '#968664')
        c.fillStyle = g
        c.fillRect(0, 0, W, H)
        c.translate(512, 512)
        c.textAlign = 'center'
        c.fillStyle = '#353129'
        c.font = 'bold 30px monospace'
        c.fillText('N O R T H L I N E', 0, -181)
        c.fillStyle = '#87301a'
        c.fillText('РЕЛЕ  /  04', 0, 225)
        for (let j = 0; j < 60; j++) {
          c.fillStyle = '#242824'
          c.fillRect(j % 5 ? -3 : -7, -485, j % 5 ? 6 : 14, j % 5 ? 22 : 47)
          c.rotate(pi / 30)
        }
        for (let j = 1; j <= 12; j++) {
          c.font = 'bold 96px Arial'
          c.fillText(j, 362 * Math.sin((j * pi) / 6), 32 - 362 * Math.cos((j * pi) / 6))
        }
      },
      0.18,
    )
    mesh.geometry = new T.CircleGeometry(0.41, 96)
    const hr = group(p, 0, y, 0.13),
      min = group(p, 0, y, 0.155)
    for (const hand of [hr, min]) {
      const l = hand === hr ? 0.219 : 0.336
      slab(hand, 0, l * 0.39, 0, hand === hr ? 0.037 : 0.021, l * 1.22, 0.013, black, resin)
      slab(hand, 0, l * 0.65, 0.007, 0.007, l * 0.54, 0.003, hand === hr ? ivory : red, card)
    }
    disc(p, 0, y, 0.171, 0.035, 0.02, brass)
    screw(p, 0, y, 0.181, 0.019)
    return { hr, min }
  }
  function taskLight(N) {
    // Bare oak between the pad and receiver, in front of the projecting sill.
    const arm = group(N, -1.26, 0.9115, 0.425)
    arm.name = 'Task lamp'
    disc(arm, 0, 0.021, 0, 0.147, 0.042, black, resin, false)
    disc(arm, 0, 0.054, 0, 0.133, 0.026, jade, paint, false)
    disc(arm, 0, 0.079, 0, 0.06, 0.044, brass, alloy, false)
    const joints = [
      [0, 0.11, 0],
      [-0.055, 0.566, 0.042],
      [-0.519, 0.806, 0.105],
    ]
    for (const [x, y, z] of joints) {
      disc(arm, x, y, z, 0.043, 0.093, jade, paint)
      disc(arm, x, y, z + 0.048, 0.027, 0.014, brass)
      screw(arm, x, y, z + 0.058, 0.014)
    }
    for (let i = 0; i < 2; i++) {
      for (const a of sides)
        pipe(
          arm,
          joints.slice(i, i + 2).map(([x, y, z]) => [x, y, z + a * 0.031]),
          0.013,
          jade,
          paint,
        )
      const coil = []
      for (let j = 0; j <= 136; j++) {
        const u = 0.13 + (0.63 * j) / 136
        coil.push(
          joints[i].map(
            (v, k) =>
              v * (1 - u) +
              joints[i + 1][k] * u +
              [0.009 * Math.cos(j * 0.8), 0, 0.01 * Math.sin(j * 0.8)][k],
          ),
        )
      }
      part(
        arm,
        new T.TubeGeometry(
          new T.CatmullRomCurve3(coil.map((v) => new T.Vector3(...v))),
          140,
          0.0027,
          6,
        ),
        0,
        0,
        0,
        nickel,
        alloy,
      )
    }
    pipe(
      arm,
      [
        [0.045, 0.032, -0.121],
        [0.093, 0.015, -0.171],
        [0.223, 0.01, -0.219],
        [0.63, 0.01, -0.243],
        [0.736, 0.052, -0.151],
        [0.736, 0.064, -0.075],
      ],
      0.009,
      black,
      resin,
    )
    const hood = group(arm, -0.605, 0.677, 0.159)
    hood.rotation.set(-0.42, 0, -0.52)
    const profile = [
      [0.199, -0.081],
      [0.202, -0.065],
      [0.146, 0.016],
      [0.132, 0.061],
      [0.09, 0.098],
      [0.059, 0.107],
      [0.059, 0.167],
      [0.04, 0.175],
      [0.001, 0.175],
    ]
    part(
      hood,
      new T.LatheGeometry(
        profile.map((v) => new T.Vector2(...v)),
        64,
      ),
      0,
      0,
      0,
      jade,
      paint,
    )
    disc(hood, 0, -0.067, 0, 0.194, 0.008, 0xffcf84, bulb, false, 64)
    ring(hood, 0, -0.079, 0, 0.199, 0.006, brass).rotation.x = pi / 2
    part(hood, new T.SphereGeometry(0.067, 32, 20), 0, -0.078, 0, 0xffcc79, bulb)
  }

  function stores(W, solid) {
    const rack = group(W, -2.425, 0, 0.44)
    solid(-9.16, 2.425, 0.885, 1.204)
    for (const a of sides) {
      for (const b of sides) {
        const x = 0.53 * a,
          z = b * 0.334
        slab(rack, x, 0.976, z, 0.043, 1.95, 0.046, jade)
        for (let i = 0; i < 16; i++)
          disc(rack, x, 0.08 + i * 0.119, z + 0.024, 0.008, 0.003, black, resin, true, 8)
      }
      pipe(
        rack,
        [
          [a * 0.508, 0.08, -0.32],
          [-a * 0.508, 1.8, -0.32],
        ],
        0.012,
        nickel,
      )
    }
    for (const y of [0.022, 0.608, 1.21, 1.81]) {
      slab(rack, 0, y, 0, 1.09, 0.038, 0.69, walnut, wood)
      slab(rack, 0, y, 0.349, 1.08, 0.044, 0.017, jade)
      for (const a of sides) screw(rack, 0.517 * a, y, 0.36)
    }
    for (const a of sides) {
      const can = group(rack, a * 0.229, 0.043, 0.005, -a * 0.091)
      slab(can, 0, 0.211, 0, 0.344, 0.421, 0.247, jade, paint, 0.043)
      for (const j of sides) {
        slab(can, 0, 0.216, 0.124, 0.025, 0.363, 0.016, jade).rotation.z = j * 0.727
        ring(can, 0, 0.212, 0.133, 0.037, 0.009, jade, paint)
        pipe(
          can,
          [
            [-0.081, 0.411, 0.043 * j],
            [-0.046, 0.482, 0.043 * j],
            [0.09, 0.482, 0.043 * j],
            [0.123, 0.409, 0.043 * j],
          ],
          0.015,
          jade,
          paint,
        )
      }
      disc(can, -0.112, 0.429, 0, 0.045, 0.041, brass, alloy, false)
      label(can, 0, 0.215, 0.145, 0.116, 0.048, 'ГОРИВО', '#962c19')
    }
    for (const [y, title] of [
      [0.63, 'ПРИКЛЮЧЕНО   /   1988'],
      [1.83, 'ЛИЧЕН СЪСТАВ   •   04'],
    ]) {
      const carton = group(rack, -0.05, y, 0, y > 1 ? 0.071 : -0.045)
      slab(carton, 0, 0.201, 0, 0.721, 0.4, 0.504, 0xb38b60, card)
      slab(carton, 0, 0.38, 0, 0.742, 0.089, 0.521, 0xcdab7e, card)
      for (const a of sides) {
        slab(carton, 0.243 * a, 0.203, 0, 0.019, 0.411, 0.508, 0x755539, card)
        slab(carton, 0.243 * a, 0.382, 0, 0.019, 0.094, 0.526, 0x755539, card)
      }
      slab(carton, 0, 0.261, 0.254, 0.169, 0.034, 0.013, black, resin)
      label(carton, 0, 0.159, 0.254, 0.302, 0.073, title, '#d7c59f', '#402d21')
    }
    const kit = group(rack, -0.022, 1.23, 0.082, -0.035)
    kit.userData.id = 'toolbox'
    const oxide = 0x9a3e24
    slab(kit, 0, 0.104, 0, 0.787, 0.208, 0.441, oxide, paint, 0.028)
    slab(kit, 0, 0.21, 0, 0.753, 0.016, 0.403, black, resin)
    const lid = group(kit, 0, 0.216, -0.209)
    lid.rotation.x = -0.32
    lid.scale.y = .885
    slab(lid, 0, 0.198, 0, 0.779, 0.391, 0.038, oxide, paint, 0.018)
    rail(lid, 0, 0.201, 0.026, 0.754, 0.358, 0.017, nickel)
    for (let j = 0; j < 6; j++) {
      const x = 0.104 * j - 0.267,
        r = 0.029 + j * 0.003
      ring(lid, x, 0.11, 0.041, r * 0.6, 0.009, nickel)
      slab(lid, x, 0.173, 0.04, 0.021, 0.111 + j * 0.006, 0.014, nickel)
      ring(lid, x, 0.225 + j * 0.004, 0.041, r * 0.76, 0.011, nickel)
    }
    slab(lid, 0, 0.17, 0.056, 0.658, 0.034, 0.012, black, resin)
    for (const a of sides) {
      slab(kit, a * 0.269, 0.177, 0.223, 0.071, 0.091, 0.012, nickel)
      screw(kit, a * 0.269, 0.16, 0.231)
      slab(kit, 0, 0.224, a * 0.095, 0.546, 0.019, 0.018, nickel)
      slab(kit, a * 0.217, 0.231, a * 0.095, 0.211, 0.054, 0.062, a < 0 ? red : jade, resin, 0.02)
    }
    label(kit, 0, 0.123, 0.221, 0.293, 0.074, 'ИНСТРУМЕНТИ   /   04')
  }
  function furnishings({ N, W, E, solid, models }) {
    const base = group(N, 0, 0, 0)
    models.desk = base
    slab(base, 0, 0.859, 0.625, 6.01, 0.066, 1.124, walnut, wood, 0.013)
    slab(base, 0, 0.838, 1.185, 6, 0.012, 0.014, brass)
    slab(base, 0, 0.533, 0.143, 5.48, 0.606, 0.092, jade)
    const drawer = group(N, -2.16, 0.69, 1.17)
    drawer.userData.id = 'drawer'
    for (const x of [-2.16, 2.16]) {
      for (const a of sides) {
        slab(base, x + 0.629 * a, 0.449, 0.62, 0.066, 0.759, 1.053, jade)
        for (const z of [0.19, 1.08]) {
          disc(base, x + 0.564 * a, 0.061, z, 0.056, 0.115, black, resin, false)
          disc(base, x + 0.564 * a, 0.043, z, 0.061, 0.024, nickel, alloy, false)
        }
      }
      slab(base, x, 0.093, 0.625, 1.302, 0.069, 1.035, black, resin)
      for (const y of [0.222, 0.456, 0.69]) {
        const moving = x < 0 && y === 0.69
        const front = moving ? drawer : group(base, x, y, 1.17)
        slab(front, 0, 0, 0, 1.18, 0.221, 0.053, jade, paint, 0.012)
        slab(front, 0, -0.085, -0.366, 1.145, 0.021, 0.713, walnut, wood)
        for (const a of sides) {
          slab(front, 0.566 * a, 0, -0.362, 0.021, 0.187, 0.691, charcoal)
          disc(front, a * 0.13, 0, 0.033, 0.033, 0.014, brass)
        }
        pipe(
          front,
          [
            [-0.13, 0, 0.033],
            [-0.125, 0, 0.086],
            [-0.098, 0, 0.097],
            [0.098, 0, 0.097],
            [0.125, 0, 0.086],
            [0.13, 0, 0.033],
          ],
          0.014,
          brass,
        )
        if (!moving)
          label(
            front,
            -0.436,
            0,
            0.029,
            0.193,
            0.054,
            y === 0.222 ? 'БЛАНКИ' : y === 0.456 ? 'ДОКЛАДИ' : 'РАЗГОВОРИ',
          )
        else {
          disc(front, 0.442, 0, 0.034, 0.034, 0.026, brass)
          slab(front, 0.442, 0, 0.049, 0.008, 0.033, 0.003, black, resin)
        }
      }
    }
    taskLight(N)
    const notes = group(N, -2.15, 0.916, 0.404, 0.119)
    notes.userData.id = 'paper'
    for (let i = 0; i < 12; i++)
      slab(
        notes,
        0,
        0.006 + i * 0.011,
        0,
        0.383,
        0.01,
        0.287,
        i % 4 ? ivory : 0xb69267,
        card,
        0.001,
      ).rotation.y = random() * 0.099
    label(notes, 0, 0.133, 0, 0.239, 0.064, 'ГРАФИК', '#dfd1a5', '#543327').rotation.x = -pi / 2
    for (let j = 0; j < 7; j++) {
      const book = group(N, 2.27 + j * 0.102, 0.912, 0.59 + random() * 0.048)
      const col = [0x672c20, jade, 0x523a29][j % 3],
        h = 0.39 + random() * 0.078
      slab(book, 0, h / 2, 0, 0.081, h - 0.012, 0.328, ivory, card)
      for (const a of sides) slab(book, 0.043 * a, h / 2, 0, 0.008, h, 0.339, col, resin)
      slab(book, 0, h / 2, 0.165, 0.096, h, 0.036, col, resin, 0.016)
      for (const y of [0.036, 0.048, h - 0.041, h - 0.053])
        slab(book, 0, y, 0.182, 0.087, 0.004, 0.004, brass)
      label(book, 0, 0.14, 0.186, 0.071, 0.039, String(1982 + j), '#ddc492', '#452717')
      disc(book, 0, 0.082, 0.182, 0.017, 0.007, brass)
      disc(book, 0, 0.082, 0.187, 0.012, 0.003, black, resin)
    }
    const bin = group(N, 3.345, 0, 0.66)
    part(
      bin,
      new T.LatheGeometry(
        [
          [0.001, 0],
          [0.188, 0.005],
          [0.246, 0.57],
          [0.235, 0.57],
          [0.18, 0.018],
          [0.001, 0.018],
        ].map((v) => new T.Vector2(...v)),
        48,
      ),
      0,
      0,
      0,
      charcoal,
      paint,
    )
    for (const y of [0.045, 0.508, 0.566])
      ring(bin, 0, y, 0, 0.188 + y * 0.101, 0.009, nickel).rotation.x = pi / 2
    for (let i = 0; i < 10; i++)
      part(
        bin,
        new T.DodecahedronGeometry(0.081),
        0.132 * Math.sin(i * 1.9),
        0.29 + random() * 0.18,
        0.123 * Math.cos(i * 1.9),
        ivory,
        card,
      ).rotation.z = i
    stores(W, solid)
    for (const wall of [W, E]) {
      const p = group(wall, 0.072, 2.555, 0.041)
      slab(p, 0, 0, 0.028, 0.529, 0.239, 0.078, black, resin, 0.039)
      slab(p, 0, 0, 0.074, 0.467, 0.19, 0.132, 0xffc88a, bulb, 0.063)
      for (let j = -3; j <= 3; j++) {
        const x = j * 0.061
        pipe(
          p,
          [
            [x, -0.11, 0.062],
            [x, -0.086, 0.143],
            [x, 0, 0.159],
            [x, 0.086, 0.143],
            [x, 0.11, 0.062],
          ],
          0.006,
          charcoal,
        )
      }
      slab(p, 0, 0, 0.16, 0.464, 0.012, 0.014, charcoal)
      const light = new T.PointLight(0xffb167, 2.5, 2.56)
      light.position.set(0.072, 2.508, 0.383)
      wall.add(light)
    }
    return drawer
  }

  function fittings({ patch, scope, clock, bus }) {
    for (const [panel, serial] of [
      [scope, 'PM–2'],
      [patch, 'PB–3'],
    ]) {
      for (const sign of sides) {
        const x = 0.701 * sign
        pipe(
          panel,
          [
            [x, -0.289, 0.008],
            [x, -0.263, 0.084],
            [x, -0.212, 0.101],
            [x, 0.219, 0.101],
            [x, 0.263, 0.084],
            [x, 0.289, 0.008],
          ],
          0.012,
          nickel,
        )
        for (const y of [-0.29, 0.29]) disc(panel, x, y, 0.012, 0.026, 0.018, black, resin)
      }
      if (panel === patch)
        label(panel, 0.487, -0.465, 0.001, 0.202, 0.044, serial + '  /  88', '#484435', '#e6ce97')
    }
    rail(scope, 0, 0.116, 0.041, 1.27, 0.46, 0.012, nickel)
    label(scope, 0, -0.453, 0.012, 0.25, 0.041, 'PM–2   /   88', '#484435', '#e6ce97')
    for (const a of sides) {
      const x = a * 0.425
      for (let j = -9; j <= 9; j++) {
        const t = j * 0.243
        slab(
          scope,
          x + 0.155 * Math.sin(t),
          -0.277 + 0.155 * Math.cos(t),
          0.007,
          0.004,
          j % 3 ? 0.014 : 0.027,
          0.003,
          ivory,
          card,
        ).rotation.z = -t
      }
      for (let j = 0; j < 7; j++)
        slab(scope, 0.221 * a, -0.377 + j * 0.025, 0.006, 0.052, 0.009, 0.009, black, resin)
      for (let i = 0; i < 3; i++) {
        const y = 0.232 - i * 0.236
        const socket = group(patch, a * 0.29, y, 0)
        socket.userData.id = (a < 0 ? 'src' : 'out') + i
        ring(socket, 0, 0, 0.06, 0.073, 0.006, brass)
        ring(socket, 0, 0, 0.074, 0.046, 0.004, nickel)
        for (let j = 0; j < 4; j++)
          screw(
            socket,
            0.071 * Math.cos((j * pi) / 2),
            0.071 * Math.sin((j * pi) / 2),
            0.066,
            0.006,
          )
      }
    }
    for (const y of [0.114, -0.122]) {
      for (const a of sides) slab(patch, 0.433 * a, y, 0.004, 0.377, 0.004, 0.004, nickel)
    }
    label(patch, -0.465, -0.456, 0.01, 0.275, 0.046, 'ЛИНИЯ   /   600 Ω', '#532d1d', '#edcd8c')
    for (const a of sides) {
      for (let j = 0; j < 8; j++)
        slab(clock, a * 0.501, -0.12 + j * 0.064, 0.006, 0.039, 0.018, 0.012, black, resin)
      for (let j = 0; j < 4; j++) screw(bus, a * 0.739, 0.264 - j * 0.176, 0.01)
    }
    label(clock, 0, -0.609, 0.011, 0.546, 0.046, 'RC–1    /    БЛОКИРОВКА')
  }
  return { furnishings, receiver, television, timepiece, fittings, bake }
}
