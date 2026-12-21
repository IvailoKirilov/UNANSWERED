import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createServer } from 'vite'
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
  const world = room(scene,newGame())
  world.animate(0,0,false,false,false)
  const failures = []
  for (const [id,spec] of Object.entries(MODEL_SPECS)) {
    const {size} = measure(world.models[id])
    if (size.some((n,i) => !(Math.abs(n/spec.size[i]-1) <= .1)))
      failures.push([id,size.map(Math.round),spec.size])
  }
  assert.deepEqual(failures,[])
})
