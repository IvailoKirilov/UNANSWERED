import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Preserve local transforms of interactive groups. Only combine fixed siblings
// with identical surface, shadow flags and pick ID. No geometry simplification.
export function batchFixed(parents, moving) {
  for (const parent of parents) {
    const groups = new Map()
    for (const m of parent.children) {
      if (!m.isMesh || m.children.length || moving.has(m) || m.isInstancedMesh ||
          !m.material.isMeshStandardMaterial || (m.material.transparent && !m.userData.print) ||
          m.geometry.attributes.color || m.raycast !== T.Mesh.prototype.raycast) continue
      // Keep high-detail fittings at opposite ends of a wall separately cullable.
      const cell = m.geometry.attributes.position.count > 100 ? Math.round(m.position.x / 1.5) : 0
      const key = [m.material.id, m.castShadow, m.receiveShadow, m.userData.id, cell].join('/')
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(m)
    }
    for (const meshes of groups.values()) {
      if (meshes.length < 2) continue
      const first = meshes[0]
      const pieces = meshes.map((m) => {
        m.updateMatrix()
        const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
        return geo.applyMatrix4(m.matrix)
      })
      const mesh = new T.Mesh(mergeGeometries(pieces), first.material)
      mesh.castShadow = first.castShadow
      mesh.receiveShadow = first.receiveShadow
      mesh.userData = { ...first.userData }
      parent.remove(...meshes)
      parent.add(mesh)
    }
  }
}

// Three already computes visible from each lamp's attenuation. Skip the
// physical material evaluation entirely where that lamp contributes zero.
const lights = T.ShaderChunk.lights_fragment_begin.replaceAll(
  'RE_Direct( directLight,', 'if ( directLight.visible ) RE_Direct( directLight,',
)
export function localLighting(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', lights)
}

// Rounded boxes and baked workshop parts repeat the same corners in adjacent
// triangles. Share vertices only when every attribute matches bit for bit.
export function indexSurface(geometry) {
  const count = geometry.attributes.position.count
  if (geometry.index || count < 256) return
  const attrs = Object.values(geometry.attributes)
  const bits = attrs.map(({ array }) => new Uint32Array(array.buffer, array.byteOffset, array.length))
  const capacity = 2 ** Math.ceil(Math.log2(count * 2))
  const table = new Uint32Array(capacity)
  const indices = new (count > 65535 ? Uint32Array : Uint16Array)(count)
  let unique = 0
  function equal(a, b) {
    for (let k = 0; k < attrs.length; k++) {
      const n = attrs[k].itemSize
      for (let j = 0; j < n; j++)
        if (bits[k][a*n+j] !== bits[k][b*n+j]) return false
    }
    return true
  }
  for (let i = 0; i < count; i++) {
    const xyz = bits[0], p = i*3
    let hash = Math.imul(xyz[p], 73856093) ^ Math.imul(xyz[p+1], 19349663) ^ Math.imul(xyz[p+2], 83492791)
    let slot = (hash ^ (hash >>> 16)) & (capacity-1)
    while (table[slot] && !equal(i, table[slot]-1)) slot = (slot+1) & (capacity-1)
    if (!table[slot]) {
      table[slot] = unique+1
      for (let k = 0; k < attrs.length; k++) {
        const n = attrs[k].itemSize
        bits[k].copyWithin(unique*n, i*n, i*n+n)
      }
      unique++
    }
    indices[i] = table[slot]-1
  }
  for (const attr of attrs) {
    attr.array = attr.array.slice(0, unique*attr.itemSize)
    attr.count = unique
  }
  geometry.setIndex(new T.BufferAttribute(indices, 1))
}
