import * as T from 'three'

// All coordinates here are local to the outside of the north wall.
export function forest(N) {
  const yard = new T.Group()
  yard.name = 'exterior'
  N.add(yard)
  let seed = 1477
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const vec = (...a) => new T.Vector3(...a)
  const rods = [],
    sprays = []
  const up = vec(0, 1, 0),
    temp = new T.Object3D()
  function rod(a, b, r, color) {
    temp.position.lerpVectors(a, b, 0.5)
    temp.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize())
    temp.scale.set(r, a.distanceTo(b), r)
    temp.updateMatrix()
    rods.push([temp.matrix.clone(), color])
  }
  function batch(geometry, material, data) {
    const m = new T.InstancedMesh(geometry, material, data.length)
    data.forEach(([matrix, color], i) => {
      m.setMatrixAt(i, matrix)
      m.setColorAt(i, new T.Color(color))
    })
    yard.add(m)
    return m
  }
  // Cut individual needles out of each whorl, retaining parallax through the canopy.
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.strokeStyle = '#fff'
  function line(x, y, a, b, w) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(a, b)
    ctx.lineWidth = w
    ctx.stroke()
  }
  line(2, 38, 254, 70, 6)
  for (let i = 0; i < 55; i++) {
    const x = i * 4,
      y = 38 + x / 8
    const h = (0.3 + rand() * 0.7) * (1 - x / 320)
    const dx = 32 * h,
      dy = (i % 2 ? -44 : 58) * h
    line(x, y, x + dx, y + dy, 3)
    for (let j = 0; j < 20; j++) {
      const u = x + (dx * j) / 20,
        v = y + (dy * j) / 20
      line(u, v, u + rand() * 22, v + (rand() - 0.4) * 22, 2)
    }
  }
  const alpha = new T.CanvasTexture(canvas)
  for (let i = 0; i < 62; i++) {
    const z = -2 - rand() * 12,
      x = (rand() - 0.5) * Math.min(21, 8 - z)
    if (Math.abs(x) < 3.65 && z > -10.6) continue
    const h = 5 + rand() * 7
    rod(vec(x, -2, z), vec(x, h, z), 0.055 + rand() * 0.124, z < -9 ? 0x486878 : 0x111f28)
    for (let j = 0; j < 72; j++) {
      const t = j / 72,
        r = (1 - t) * 1.6 + 0.39,
        a = j * 2.39
      temp.position.set(
        x + Math.cos(a) * r * 0.45,
        0.2 + t * h + rand() * 0.32,
        z + Math.sin(a) * r * 0.45,
      )
      temp.rotation.set(-0.65 + rand() * 1.3, -a, -0.25 - rand() * 0.52, 'YZX')
      temp.scale.set(r * (0.8 + rand() * 0.6), 0.48 + r * 0.44, 1)
      temp.updateMatrix()
      sprays.push([
        temp.matrix.clone(),
        new T.Color(z < -9 ? 0x4b7586 : 0x112530).multiplyScalar(0.45 + rand() * 0.85),
      ])
    }
  }
  const foliage = batch(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: alpha, alphaTest: 0.39, side: T.DoubleSide }),
    sprays,
  )
  foliage.material.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = windTime
    shader.vertexShader = 'uniform float windTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vec3 base=instanceMatrix[3].xyz;
       float gust=sin(windTime*1.7+base.x*.84+base.z*.62);
       transformed.y+=(.014*gust+.007*sin(windTime*3.1+base.y*2.))*(position.x+.5);`,
    )
  }
  const windTime = { value: 0 }
  const land = new T.PlaneGeometry(28, 14, 80, 40)
  land.rotateX(-Math.PI / 2)
  const v = land.attributes.position
  for (let i = 0; i < v.count; i++)
    v.setY(i, rand() * 0.16 + 0.32 * Math.sin(v.getX(i)) - 0.1 * v.getZ(i))
  const floor = new T.Mesh(land, new T.MeshBasicMaterial({ color: 0x172b32 }))
  floor.position.set(0, -0.8, -7)
  yard.add(floor)
  // River below the access bridge. A narrow, curved strip reflects the rows of lights.
  const river = new T.CatmullRomCurve3([
    vec(-9,.02,-4.4),vec(-4,.05,-5.7),vec(.5,.02,-4.75),vec(5,.03,-5.5),vec(9,.02,-5)
  ])
  const water = new T.PlaneGeometry(1,1,48,1)
  const bank = water.attributes.position
  for (let i=0;i<bank.count;i++) {
    const p = river.getPoint(bank.getX(i)+.5)
    bank.setXYZ(i,p.x,p.y,p.z-bank.getY(i)*.83)
  }
  water.computeVertexNormals()
  yard.add(new T.Mesh(water,new T.MeshStandardMaterial({color:0x274d5e,roughness:.16,metalness:.45})))
  for (const x of [-.65,.65]) {
    rod(vec(x,.26,-4),vec(x,.26,-5.7),.048,0x6a655b)
    for (const z of [-4,-5.7]) rod(vec(x,-.45,z),vec(x,.26,z),.065,0x756653)
  }
  for (let i=0;i<12;i++)
    rod(vec(-.66,.09,-4-i*.15),vec(.66,.09,-4-i*.15),.087,0x63544a)
  for (let x = -7; x < 8; x += 1.75) rod(vec(x, -1, -3.3), vec(x, 1.08, -3.3), 0.038, 0x26373d)
  for (const y of [0.48, 0.87, 1]) rod(vec(-8, y, -3.3), vec(8, y, -3.3), 0.011, 0x0d1d25)
  const joint = (i, j) =>
    vec(
      0.88 + Math.cos((i * Math.PI) / 2 + 0.4) * (0.79 - j * 0.047),
      j * 0.69 - 1,
      -7 + Math.sin((i * Math.PI) / 2 + 0.4) * (0.79 - j * 0.047),
    )
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 13; j++) {
      rod(joint(i, j), joint(i, j + 1), 0.04, 0x58788b)
      rod(joint(i, j), joint(i + 1, j + 1), 0.017, 0x658495)
      rod(joint(i, j), joint(i + 1, j), 0.023, 0x1b2b32)
    }
  for (const x of [-6, 7]) rod(joint(0, 9), vec(x, -1, -3), 0.012, 0x192329)
  batch(new T.CylinderGeometry(1, 1, 1, 7), new T.MeshBasicMaterial(), rods)
  const beacon = new T.Mesh(
    new T.SphereGeometry(0.094),
    new T.MeshBasicMaterial({ color: 0xff451a }),
  )
  beacon.material.color.multiplyScalar(7)
  beacon.position.copy(joint(1, 4))
  yard.add(beacon)
  // Six terraced service roads. The sixth has reflectors but no current.
  const markers = []
  for (let row=0; row<6; row++)
    for (let j=0;j<20;j++)
      markers.push([new T.Matrix4().makeTranslation(-3.42+j*.36,.3+row*.28,-6-row*.75),
        row===5 ? 0x394550 : 0xffc475])
  // A concrete ledge remains visible even where the lamps have lost power.
  const ledges = []
  for (let row=0; row<6; row++)
    ledges.push([new T.Matrix4().makeTranslation(0,.15+row*.28,-6-row*.75),0x435361])
  batch(new T.BoxGeometry(7.15,.15,.48),new T.MeshStandardMaterial(),ledges)
  batch(new T.SphereGeometry(.041,6,4),new T.MeshBasicMaterial({fog:false}),markers)
  // A second bank of lit station windows gradually approaches during the outage.
  const copy = new T.Group()
  yard.add(copy)
  function slab(x, y, z, w, h, d, c) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c }))
    m.position.set(x, y, z)
    copy.add(m)
  }
  slab(0, 1, -0.28, 5.7, 3.8, 0.4, 0x110e12)
  for (let i = -2; i <= 2; i++) slab(i, 1.82, 0, 0.92, 1.4, 0.08, 0xb85a38)
  slab(0.9, 1.53, 0.1, 1.03, 0.82, 0.1, 0x160f11)
  slab(0.9, 1.54, 0.18, 0.7, 0.52, 0.1, 0x70c7ae)
  slab(-0.45, 1.36, 0.1, 0.97, 0.45, 0.12, 0x160f11)
  yard.traverse((m) => (m.raycast = () => {}))
  return (t, s) => {
    windTime.value = t
    copy.visible = s.stage >= 8 && !s.ending
    copy.position.set(0, 0, -5.7 + Math.sin(t*.21) * 0.93)
    beacon.visible = s.past === 3 || t % 3 < 0.45
  }
}
