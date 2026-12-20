const clamp = (n, low, high) => Math.max(low, Math.min(n, high))
const radius = 0.225

// Two passes handle intersecting furniture and walls. An opening drawer or locker
// can encompass the player's centre, in which case escape by the closest face.
export function resolveBody(p, boxes) {
  for (let pass = 0; pass < 2; pass++) {
    for (const [left, right, near, far] of boxes) {
      const dx = p.x - clamp(p.x, left, right)
      const dz = p.z - clamp(p.z, near, far)
      const d2 = dx * dx + dz * dz
      if (d2 >= radius * radius) continue
      if (d2 > 0) {
        const push = radius / Math.sqrt(d2) - 1
        p.x += dx * push
        p.z += dz * push
      } else {
        const gap = Math.min(p.x - left, right - p.x, p.z - near, far - p.z)
        if (gap === p.z - near) p.z = near - radius
        else if (gap === far - p.z) p.z = far + radius
        else p.x = gap === p.x - left ? left - radius : right + radius
      }
    }
    p.x = clamp(p.x, -7.28, 7.28)
    p.z = clamp(p.z, -3.05, 3.05)
  }
}

// The locker opens around the hinge near the coat. Resolve against its actual
// swinging edge instead of blocking the entire sweep after it opens.
export function resolveLocker(p, angle) {
  const x = p.x + .91, z = p.z - 2.82
  const ux = -Math.cos(angle), uz = Math.sin(angle)
  const along = clamp(x * ux + z * uz, 0, 1.12)
  const dx = x - along * ux, dz = z - along * uz
  const d = Math.hypot(dx, dz)
  const clearance = radius + .035
  if (d >= clearance) return
  const outward = dx * uz - dz * ux
  if (along > 0 && along < 1.12 && (d < .001 || (outward < 0 && angle > -1.45))) {
    // At low frame rates an opening door can overtake the body in a single frame.
    p.x -= uz * (clearance + outward)
    p.z += ux * (clearance + outward)
  } else if (d > 0) {
    p.x += dx * (clearance / d - 1)
    p.z += dz * (clearance / d - 1)
  }
}
