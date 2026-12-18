import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { batchFixed, indexSurface } from './src/rendering.js'

test('indexing preserves positions, normals, texture seams and face colours exactly', () => {
  const geo = new T.BoxGeometry(2, 1, 1, 8, 8, 8).toNonIndexed()
  const colors = new Float32Array(geo.attributes.position.count * 3)
  colors[0] = 0.0000001
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  const original = geo.clone()
  indexSurface(geo)
  assert.ok(geo.attributes.position.count < original.attributes.position.count)
  const restored = geo.toNonIndexed()
  for (const [name, attr] of Object.entries(original.attributes))
    assert.deepEqual(restored.attributes[name].array, attr.array)
})

test('fixed batches keep separate control targets, moving pieces and ray distances', () => {
  const panel = new T.Group()
  const material = new T.MeshStandardMaterial()
  const parts = ['left', 'left', 'left', 'right'].map((id, i) => {
    const m = new T.Mesh(new T.BoxGeometry(), material)
    m.position.set(i * 2, 0, i / 10)
    m.userData.id = id
    panel.add(m)
    return m
  })
  batchFixed([panel], new Set([parts[2]]))
  assert.equal(panel.children.length, 3)
  assert.equal(parts[2].parent, panel)
  panel.updateMatrixWorld()
  parts.forEach((m, i) => {
    const ray = new T.Raycaster(new T.Vector3(i * 2, 0, 3), new T.Vector3(0, 0, -1))
    const [hit] = ray.intersectObject(panel)
    assert.equal(hit.object.userData.id, m.userData.id)
    assert.ok(Math.abs(hit.distance - (2.5 - i / 10)) < 1e-6)
  })
})
