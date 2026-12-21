import * as T from 'three'
import { measure, MODEL_SPECS } from './scale.js'

export function debugStation(scene,camera,world) {
  const panel = document.createElement('aside')
  panel.className = 'dimensions'
  document.body.append(panel)
  function tag(text) {
    const m = document.createElement('span')
    m.textContent = text
    panel.append(m)
    return m
  }
  const clock = tag('')
  const entries = Object.entries(world.models).map(([id,obj]) => {
    const {bounds,size} = measure(obj)
    const at = bounds.getCenter(new T.Vector3())
    at.y = bounds.max.y + .05
    return { at:obj.worldToLocal(at), obj, label:tag(MODEL_SPECS[id].label+' '+size.map(Math.round).join('×')) }
  })
  const guides = new T.Group()
  scene.add(guides)
  const ink = new T.MeshBasicMaterial({color:0x84fada,wireframe:true})
  function marker(geo,x,y,z) {
    const m = new T.Mesh(geo,ink)
    m.position.set(x,y,z)
    guides.add(m)
  }
  marker(new T.BoxGeometry(),1.7,.5,.5)
  marker(new T.SphereGeometry(.115,10,8),2.6,1.635,.5)
  marker(new T.CapsuleGeometry(.18,.36,3,8),2.6,1.15,.5)
  for (const sign of [-1,1]) {
    marker(new T.CapsuleGeometry(.076,.7,3,8),2.6+sign*.1,.426,.5)
    marker(new T.CapsuleGeometry(.055,.56,3,8),2.6+sign*.24,1.06,.5)
  }
  const boxes = [...world.colliders,...world.gates.bounds].map(rect => {
    const box = new T.Box3Helper(new T.Box3(),0xffae34)
    guides.add(box)
    return {rect,box}
  })
  guides.traverse(m => m.raycast = () => {})
  let seconds = 0
  window.addEventListener('keydown',e => {
    if (e.code === 'KeyC' && !e.repeat && !document.querySelector('dialog[open]'))
      guides.visible = !guides.visible
  })
  const v = new T.Vector3()
  return dt => {
    seconds += dt
    clock.textContent = Math.floor(seconds/60)+' мин '+Math.floor(seconds%60)+' с · см · C – колизии'
    for (const {rect:[a,b,c,d],box} of boxes) {
      box.box.min.set(a,.01,c)
      box.box.max.set(b,1,d)
    }
    guides.updateMatrixWorld()
    for (const {at,obj,label} of entries) {
      v.copy(at).applyMatrix4(obj.matrixWorld)
      const far = v.distanceTo(camera.position)>4.8
      v.project(camera)
      label.hidden = far || Math.abs(v.z)>1 || Math.abs(v.x)>1 || Math.abs(v.y)>1
      label.style.left = (1+v.x)*50+'%'
      label.style.top = (1-v.y)*50+'%'
    }
  }
}
