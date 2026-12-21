import * as T from 'three'
import { measure, MODEL_SPECS } from './scale.js'

// Render a copy of the real model, sharing its geometry and textures.
// Only the preview turns. The original, its ray targets and colliders stay put.
export function inspector(models, renderer) {
  const view = document.getElementById('sample')
  const box = document.getElementById('inspection')
  const rotate = document.getElementById('rotate')
  const label = document.createElement('p')
  label.className = 'modelLabel'
  box.prepend(label)
  const zoom = document.createElement('input')
  zoom.type = 'range'
  zoom.min = 100
  zoom.max = 220
  const control = document.createElement('label')
  control.append('Увеличи',zoom)
  box.append(control)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(36,view.width/view.height,.01,25)
  const pivot = new T.Group()
  const light = new T.DirectionalLight(0xffe6ce,3)
  light.position.set(-2,3,4)
  scene.add(pivot,light,new T.HemisphereLight(0xfafaff,0x829eaa,2))
  scene.background = new T.Color(0x102124)
  // Keep the main canvas intact while the equipment dialog is open.
  const target = new T.WebGLRenderTarget(view.width, view.height)
  target.texture.colorSpace = T.SRGBColorSpace
  const pixels = new Uint8Array(view.width * view.height * 4)
  const context = view.getContext('2d')
  const frame = context.createImageData(view.width, view.height)
  function draw() {
    pivot.rotation.y = rotate.value * Math.PI / 180
    camera.zoom = zoom.value / 100
    camera.updateProjectionMatrix()
    const previous = renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(previous)
    renderer.readRenderTargetPixels(target, 0, 0, view.width, view.height, pixels)
    // WebGL reads rows starting at the bottom, Canvas starts at the top.
    const stride = view.width * 4
    for (let y = 0; y < view.height; y++) {
      const row = pixels.subarray(y * stride, (y + 1) * stride)
      frame.data.set(row, (view.height - y - 1) * stride)
    }
    context.putImageData(frame, 0, 0)
  }
  rotate.addEventListener('input',draw)
  zoom.addEventListener('input',draw)
  // Pointer capture keeps a drag active even if it leaves the preview.
  let drag
  view.addEventListener('pointerdown', e => {
    if (e.button !== 0 || drag) return
    view.setPointerCapture(e.pointerId)
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,angle:+rotate.value,tilt:pivot.rotation.x}
  })
  view.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return
    rotate.value = T.MathUtils.euclideanModulo(drag.angle + (e.clientX-drag.x)*.7 + 180,360)-180
    pivot.rotation.x = T.MathUtils.clamp(drag.tilt + (e.clientY-drag.y)*.009,-1.45,1.45)
    draw()
  })
  view.addEventListener('lostpointercapture', () => { drag = null })
  const button = document.getElementById('inspect')
  let model
  button.addEventListener('click',()=>{
    box.hidden = !box.hidden
    button.textContent = box.hidden ? 'Оглед' : 'Върни'
    if (box.hidden) return
    pivot.clear()
    const copy = model.clone()
    copy.position.set(0,0,0)
    copy.rotation.set(0,0,0)
    copy.scale.y *= .82
    copy.traverse(m => {
      if (m.userData.effect || m.isLight) m.visible = false
    })
    const {bounds} = measure(copy)
    copy.position.sub(bounds.getCenter(new T.Vector3()))
    pivot.add(copy)
    camera.position.z = bounds.getSize(new T.Vector3()).length()*1.7
    pivot.rotation.x = .18
    rotate.value = 0
    zoom.value = 100
    draw()
  })
  return (place,modelId) => {
    const id = modelId || {phone:'phone1',module:'patch'}[place] || place
    model = models[id]
    label.textContent = MODEL_SPECS[id]?.label || ''
    drag = null
    button.hidden = !model
    box.hidden = true
    button.textContent = 'Оглед'
  }
}
