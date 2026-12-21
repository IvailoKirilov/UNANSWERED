import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createServer } from 'vite'
import { identify } from './src/interaction.js'
import { resolveBody } from './src/motion.js'
import { newGame } from './src/game.js'
import { MODEL_SPECS, measure } from './src/scale.js'

// No GPU needed. Only canvas painting and image decoding are stubbed.
// Vite loads the same map imports as the browser.
test('assembled station fits the centimetre specifications after batching', async t => {
  const vite = await createServer({ server: { middlewareMode:true, hmr:false, ws:false, watch:null },
    optimizeDeps:{noDiscovery:true} })
  t.after(() => vite.close())
  const ctx = new Proxy({createImageData: () => ({data:new Uint8Array(0)})}, {get: (o,k) => o[k] ?? (() => ctx)})
  const canvas = { getContext: () => ctx }
  global.document = { createElement: () => ({...canvas}), getElementById: () => canvas }
  t.after(() => delete global.document)
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async () => new T.Texture())
  const {loadStation} = await vite.ssrLoadModule('/src/hd.js')
  const {room} = await vite.ssrLoadModule('/src/room.js')
  const scene = new T.Scene()
  await loadStation({shadowMap:{}},scene,()=>{})
  const state = newGame()
  const world = room(scene,state)
  world.animate(0,0,false,false,false)
  const failures = []
  for (const [id,spec] of Object.entries(MODEL_SPECS)) {
    const {size,pivot} = measure(world.models[id])
    if (process.env.MEASURE) console.log(id, size.map(Math.round), pivot.toArray().map(n=>Math.round(n*100)))
    if (spec.footprint) {
      const [w,d] = spec.footprint
      assert.ok(world.colliders.some(([a,b,c,e]) =>
        Math.abs((b-a)*100-w)<.01 && Math.abs((e-c)*100-d)<.01 &&
        Math.abs((a+b)/2-pivot.x)<.12 && Math.abs((c+e)/2-pivot.z)<.12),id)
    }
    if (size.some((n,i) => !(Math.abs(n/spec.size[i]-1) <= .1)))
      failures.push([id,size.map(Math.round),spec.size])
  }
  assert.deepEqual(failures,[])

  // Shoot from standing height at the front of each desk instrument.
  scene.updateMatrixWorld(true)
  for (const [id,expected] of Object.entries({
    phone1:'phone',phone2:'phone',phone3:'phone',paper:'paper',
    terminal:'terminal',keyboard:'terminal',printer:'printer',radio:'radio',tv:'tv',
    parts:'parts',records:'records',maintenance:'maintenance',patch:'module',scope:'module',
    map:'map',bed:'bed',door:'door',recordsDoor:'recordsDoor',serviceDoor:'serviceDoor',
  })) {
    const target = measure(world.models[id]).bounds.getCenter(new T.Vector3())
    const eye = target.clone()
    eye.y = 1.59
    if (['door','maintenance'].includes(id)) eye.z -= 1.35
    else if (['tv','map','bed','recordsDoor','serviceDoor','patch','scope'].includes(id)) eye.x -= Math.sign(eye.x)*1.35
    else eye.z += 1.25
    const ray = new T.Raycaster(eye,target.clone().sub(eye).normalize(),0,2.95)
    const hit = ray.intersectObjects(scene.children,true).find(({object}) => {
      for (let p = object; p; p = p.parent) if (!p.visible) return false
      return true
    })
    assert.equal(identify(hit?.object),expected,id)
  }

  // Walk the same circular body up to each closed gate and through the open gap.
  for (const {id,sign} of world.gates.doors) {
    const p = {x:3*sign, z:.96*sign}
    const advance = () => {
      p.x += sign*.025
      resolveBody(p,[...world.colliders,...world.gates.bounds])
    }
    for (let i=0;i<60;i++) advance()
    assert.ok(Math.abs(p.x)<4)
    assert.ok(world.gates.toggle(id,p))
    world.gates.update(2,p)
    for (let i=0;i<70;i++) advance()
    assert.ok(Math.abs(p.x)>4.8)
  }
  state.shelfTime = .85
  world.animate(.4,.4,false,false,false)
  const reader = {x:-6.64,z:2.47}
  resolveBody(reader,world.colliders)
  assert.ok(reader.z<2.32)

  // The cutscene lens must release the player's configured field of view.
  const { director } = await vite.ssrLoadModule('/src/cinema.js')
  document.body = { classList: { toggle() {} } }
  canvas.value = 0
  canvas.animate = () => {}
  const camera = new T.PerspectiveCamera(73)
  camera.userData.baseFov = 73
  const film = director(scene,camera,world,state)
  film.cue('intro',8,0)
  film.update(.2)
  const start = camera.position.clone()
  film.update(.7)
  assert.ok(camera.position.distanceTo(start) > 0)
  assert.ok(camera.userData.focus > 0)
  assert.notEqual(camera.fov,73)
  film.stop()
  assert.equal(camera.userData.focus,0)
  assert.equal(camera.fov,73)
  film.cue('intro',12,3)
  film.update(.35)
  assert.ok(world.door.rotation.y>1)
  film.stop()
  assert.equal(world.door.rotation.y,0)
  assert.equal(world.landing.visible,false)
  state.step = 'spare'
  world.animate(.5,1,false,false,false)
  assert.ok(world.meter.rotation.z>.85)
  state.step = 'silence'
  world.animate(.5,2,false,false,false)
  assert.ok(world.meter.rotation.z<0)
  for (const [event,id] of [['test','Проба'],['friend',159],['manual',203],['mute',240]]) {
    film.cue(event,id,0)
    film.update(1)
    assert.ok(camera.position.toArray().every(Number.isFinite))
    assert.ok(camera.userData.focus>0)
    film.stop()
    assert.equal(camera.fov,73)
  }
})
