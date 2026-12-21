import { forest } from './forest.js'
import * as T from 'three'

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const files = import.meta.glob('./maps/*.webp', {
  eager: true,
  query: '?inline',
  import: 'default',
})
const library = {}
export async function loadStation(renderer, scene, ready) {
  const images = new T.TextureLoader()
  const entries = Object.entries(files)
  let count = 0
  await Promise.all(
    entries.map(async ([path, url]) => {
      const name = path.split('/').pop().split('.')[0]
      const map = await images.loadAsync(url)
      if (name.endsWith('Color') || name === 'forest') map.colorSpace = T.SRGBColorSpace
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.anisotropy = 8
      library[name] = map
      ready(Math.round((++count / entries.length) * 100))
    }),
  )
  renderer.shadowMap.autoUpdate = true
}
// Capture once after the room is dressed. Three filters the cubemap for rough materials.
export function captureRoom(renderer, scene) {
  const cube = new T.WebGLCubeRenderTarget(256, {
    type: renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType,
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  const probe = new T.CubeCamera(0.08, 38, cube)
  probe.position.set(0, 1.63, -1.62)
  const glass = scene.getObjectByName('rainGlass')
  glass.visible = false
  probe.update(renderer, scene)
  glass.visible = true
  glass.material.uniforms.reflection.value = cube.texture
  scene.environment = cube.texture
  scene.environmentIntensity = 0.84
}
export function finish(
  name,
  color,
  repeat = [1, 1],
  relief = 0.6,
  metalness = 0,
  roughness = 0.91,
) {
  function surface(kind) {
    const t = library[name + kind].clone()
    t.repeat.set(...repeat)
    return t
  }
  return new T.MeshStandardMaterial({
    color,
    map: surface('Color'),
    normalMap: surface('Normal'),
    normalScale: new T.Vector2(relief, relief),
    roughnessMap: surface('Rough'),
    metalness,
    roughness,
  })
}
export function soften(mesh, r = 0.01) {
  const { x, y, z } = mesh.scale
  mesh.geometry = new RoundedBoxGeometry(x, y, z, 3, r).scale(1 / x, 1 / y, 1 / z)
  return mesh
}
export function background(N) {
  const m = new T.Mesh(
    new T.SphereGeometry(23, 96, 60),
    new T.MeshBasicMaterial({ side: T.BackSide, color: 0x416585, map: library.forest, fog: false }),
  )
  m.position.set(0, 1.3, 1)
  m.rotation.y = 1.6
  N.add(m)
  // Runoff on the outside of the glass, in addition to the falling rain.
  const wet = new T.Mesh(
    new T.PlaneGeometry(4.86, 1.64),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time: { value: 0 }, reflection: { value: null } },
      vertexShader:
        'varying vec2 v; varying vec3 pos; void main(){v=uv;pos=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v; varying vec3 pos;uniform samplerCube reflection; uniform float time;
  float hash(vec2 p){return fract(sin(dot(p,vec2(17.73,58.56)))*4375.342);}
  void main(){
   vec2 q=v*vec2(91.,20.);float n=hash(vec2(floor(q.x),5.));
   q.y+=time*(.19+pow(n,8.)*2.7)+n*11.;
   float seed=hash(floor(q));
   vec2 p=fract(q)-vec2(.24+.54*n,.44);
   p.y*=1.6;
   p.x+=.018*sin(v.y*34.+n*9.);
   float r=length(p);
   // A second, almost stationary population of fine beads catches room reflections.
   vec2 cell=v*vec2(178.,60.);
   vec2 local=fract(cell)-.5;
   vec2 bead=local+.55*(vec2(hash(floor(cell)),hash(floor(cell)+31.))-.5);
   float radius=.018+.115*pow(hash(floor(cell)+58.),3.);
   float footprint=max(.012,fwidth(cell.x));
   float mask=(1.-smoothstep(radius,radius+footprint*.42,length(bead)))*(1.-smoothstep(.15,.55,footprint));
   vec2 slope=bead/max(.03,radius)*mask;
   float rim=(1.-smoothstep(.0,.038,abs(r-.094*seed)))*seed;
   float line=(1.-smoothstep(.0,.043,abs(p.x)))*step(.0,p.y)*pow(n,8.);
   vec3 d=reflect(normalize(pos-cameraPosition),normalize(vec3(slope*.52+p*(rim*2.9+line*.9),1.)));
   vec3 intercept=(mix(vec3(-4.,0.,-3.5),vec3(4.,2.624,3.5),step(vec3(0.),d))-pos)/(d+vec3(.00001));
   vec3 ray=pos+min(intercept.x,min(intercept.y,intercept.z))*d-vec3(0.,1.63,-1.62);
   vec3 reflected=textureCube(reflection,ray,1.8).rgb;
   float fresnel=pow(1.-abs(d.z),3.);
   gl_FragColor=vec4(reflected+vec3(.004,.012,.02)+vec3(.37,.6,.78)*(rim*.26+line*.055+mask*max(0.,-slope.y)*.29),.16+.38*fresnel+.26*rim+.25*mask);
  }`,
    }),
  )
  wet.name = 'rainGlass'
  wet.position.set(0, 1.88, -0.038)
  wet.raycast = () => {}
  N.add(wet)
  const outside = forest(N)
  return (t, s) => {
    outside(t, s)
    wet.visible = s.ending !== "Answered"
    wet.material.uniforms.time.value = (s.stage >= 8 && !s.ending) ? -t : t
    m.material.color.setHex((s.stage >= 8 && !s.ending) ? 0x973b26 : s.past === 2 ? 0x85a4ba : 0x385473)
  }
}
export function lighting(scene, N) {
  const task = new T.SpotLight(0xffad5a, 4.55, 3.05, 0.936, 0.62, 1.9)
  task.position.set(-1.93, 1.485, 0.637)
  task.target.position.set(-2.127, 0.906, 0.85)
  N.add(task, task.target)
  const ceiling = new T.SpotLight(0xa2c8ce, 16, 7.5, 1.26, 0.48, 1.66)
  ceiling.position.set(1.92, 2.844, 0.08)
  ceiling.target.position.set(0.1, 0.18, -1.7)
  scene.add(ceiling, ceiling.target)
  const back = new T.SpotLight(0xffdfbb, 7.2, 6.8, 1.16, 0.65, 1.6)
  back.position.set(-1.93, 2.845, 0.14)
  back.target.position.set(0.13, 1.1, 3.3)
  scene.add(back, back.target)
  for (const source of [task, ceiling, back]) {
    source.castShadow = true
    source.shadow.mapSize.set(source === task ? 1024 : 2048, source === task ? 1024 : 2048)
    source.shadow.camera.near = 0.055
    source.shadow.bias = -0.00023
    source.shadow.normalBias = 0.0025
    source.shadow.radius = source === task ? 3.5 : 5
    source.shadow.autoUpdate = false
    source.shadow.needsUpdate = true
  }
  scene.traverse((m) => {
    if (!m.isMesh || m.material.transparent || m.material.isMeshBasicMaterial) return
    m.receiveShadow = true
    if (!m.material.isShaderMaterial) m.castShadow = true
  })
  // The desk lamp cannot reach the locker, route map or archive. Invalidate
  // only its own casters, independently of the two room-wide shadow maps.
  function shadowUpdates(...lights) {
    let previous, settle = 0
    return (stamp, now) => {
      if (stamp === previous && (!settle || now < settle)) return
      settle = stamp === previous ? 0 : now + 700
      previous = stamp
      for (const light of lights) light.shadow.needsUpdate = true
    }
  }
  const roomShadows = shadowUpdates(ceiling, back)
  const deskShadows = shadowUpdates(task)
  return (s) => {
    const now = performance.now()
    const desk = Number(s.bureau && !s.past) + 2 * Number(!s.stage && !s.past)
    deskShadows(desk, now)
    roomShadows([desk, s.cabinet && !s.past, s.past, s.stage, s.archive, s.key, s.fuse, s.test].join(), now)
    back.intensity = s.past === 2 ? 10 : s.past === 3 ? 2.3 : 6.5
    ceiling.intensity = s.past === 2 ? 17 : s.past === 3 ? 1.6 : s.stage >= 8 ? 2.1 : 4.9
  }
}
