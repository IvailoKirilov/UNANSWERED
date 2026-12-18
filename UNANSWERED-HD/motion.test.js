import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveBody, resolveLocker } from './src/motion.js'

test('a diagonal approach slides along the desk without losing lateral motion', () => {
  const p = { x: 0, z: -1.9 }
  for (let i = 0; i < 30; i++) {
    p.x += 0.02
    p.z -= 0.02
    resolveBody(p, [[-3, 3, -3.4, -2.275]])
  }
  assert.ok(Math.abs(p.x - 0.6) < 1e-6)
  assert.ok(Math.abs(p.z + 2.05) < 1e-6)
})

test('an opening drawer pushes the player back, preserving their aim across the desk', () => {
  const p = { x: -2.1, z: -1.8 }
  resolveBody(p, [[-2.78, -1.53, -2.36, -1.755]])
  assert.equal(p.x, -2.1)
  assert.ok(Math.abs(p.z + 1.53) < 1e-6)
})

test('a rounded corner displaces the body along its normal and stays stable', () => {
  const p = { x: 0.1, z: 0.1 }
  const corner = [[-1, 0, -1, 0]]
  resolveBody(p, corner)
  assert.equal(p.x, p.z)
  assert.ok(Math.abs(Math.hypot(p.x, p.z) - 0.225) < 1e-6)
  const before = { ...p }
  resolveBody(p, corner)
  assert.deepEqual(p, before)
})

test('the open locker blocks its door but leaves the shelf accessible', () => {
  const p = { x: -1.47, z: 2.25 }
  resolveLocker(p, -Math.PI / 2)
  assert.deepEqual(p, { x: -1.47, z: 2.25 })
  p.x = -.99
  resolveLocker(p, -Math.PI / 2)
  assert.ok(Math.abs(p.x + 1.17) < 1e-6)
})
