import * as T from 'three'

// One atlas for the entire station. Keep a gutter around each print for mip filtering.
export function lettering() {
  const page = document.createElement('canvas')
  page.width = 4096
  page.height = 4096
  const ctx = page.getContext('2d')
  const map = new T.CanvasTexture(page)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const material = new T.MeshStandardMaterial({
    map, transparent: true, depthWrite: false, roughness: 0.77,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  })
  let slot = 0
  return function label(parent, x, y, z, width, height, text, bg = '#182321', fg = '#eee4bd', id, segments = 1) {
    const paper = ['#d2bc93', '#e1c897', '#decc9a', '#dac797', '#d7c59f', '#ddc492'].includes(bg)
    const plate = paper || ['#134a47','#68391d','#572a21','#873e20','#8a411f','#bc8735','#151f1c','#484435',
      '#532d1d','#24271b','#962c19'].includes(bg) || text.includes('STORES')
    const left = (slot % 8) * 512 + 8
    const top = Math.floor(slot++ / 8) * 128 + 6
    if (top + 116 > page.height) throw Error('Station lettering atlas full')
    // Draw in physical proportions, then resample into a fixed atlas cell.
    const w = 496, h = w * height / width
    ctx.save()
    ctx.translate(left, top)
    ctx.scale(1, 116 / h)
    ctx.beginPath()
    ctx.roundRect(0, 0, w, h, paper ? 2 : Math.min(9, h * 0.12))
    ctx.clip()
    if (plate) {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      if (!paper) {
        ctx.fillStyle = '#a99572'
        for (const x of [12, w - 12]) {
          ctx.beginPath()
          ctx.arc(x, h / 2, 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    const title = text.includes('04    /') || text === 'PULSE ARCHIVE'
    const ink = text.replace(/\s+/g,' ')
    const size = h * (paper ? 0.72 : 0.77)
    ctx.font = (paper ? 'bold ' : '700 ') + size + 'px ' +
      (paper ? '"Courier New", monospace' : '"Arial Narrow", Arial, sans-serif')
    ctx.letterSpacing = (title ? .09 : .028) * size + 'px'
    const bounds = ctx.measureText(ink)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.fillText(ink, w / 2, (h + bounds.actualBoundingBoxAscent - bounds.actualBoundingBoxDescent) / 2, w * .91)
    // Wear removes pigment without filling the exposed steel with a flat background.
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = '#0005'
    for (let i = 0; i < 680; i++)
      ctx.fillRect(Math.random()*w, Math.random()*h, Math.random()*4, Math.random()*h*.027)
    ctx.restore()
    const geo = new T.PlaneGeometry(width, height, segments, Math.ceil(segments / 4))
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (left + uv.getX(i)*w)/page.width, 1-(top + (1-uv.getY(i))*116)/page.height)
    const mesh = new T.Mesh(geo, material)
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    mesh.name = text
    mesh.userData.print = true
    if (id) mesh.userData.id = id
    parent.add(mesh)
    return mesh
  }
}
