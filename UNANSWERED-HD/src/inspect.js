import * as T from 'three'
import { measure } from './scale.js'

// Render a copy of the real model, sharing its geometry and textures.
// Only the preview turns. The original, its ray targets and colliders stay put.
export function inspector(models, renderer) {
  const view = document.getElementById('sample')
  const box = document.getElementById('inspection')
  const rotate = document.getElementById('rotate')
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
    rotate.value = 0
    draw()
  })
  return place => {
    model = models[{phone:'phone1',module:'patch'}[place] || place]
    button.hidden = !model
    box.hidden = true
    button.textContent = 'Оглед'
  }
}
