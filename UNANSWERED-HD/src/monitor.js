import * as T from 'three'
import { missing } from './game.js'
import { localLighting } from './rendering.js'

// The desk recording is seen through the same curved, reflective CRT as the
// standby display. Limit the second camera to VHS cadence and close views.
export function deskCamera(scene) {
  const recorder = new T.PerspectiveCamera(54, 4 / 3, 0.06, 6)
  const eye = scene.getObjectByName('desk-camera')
  eye.getWorldPosition(recorder.position)
  eye.getWorldQuaternion(recorder.quaternion)
  recorder.rotateY(Math.PI)
  return recorder
}
export function monitor(renderer, scene, camera, world) {
  const recorder = deskCamera(scene)
  const frame = new T.WebGLRenderTarget(384, 288)
  const surface = world.crt.material
  const active = { value: 0 }
  const time = { value: 0 }
  const picture = { value: frame.texture }
  surface.customProgramCacheKey = () => 'station-vhs'
  surface.onBeforeCompile = (shader) => {
    localLighting(shader)
    Object.assign(shader.uniforms, { picture, playback: active, tapeTime: time })
    shader.fragmentShader =
      'uniform sampler2D picture; uniform float playback, tapeTime;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        if (playback > .5) {
          vec2 uv = vEmissiveMapUv;
          float y = floor(uv.y * 144.);
          float grain = fract(sin(dot(floor(uv*vec2(320.,144.)),vec2(21.3,12.41))+floor(tapeTime*12.))*1141.);
          float wobble = .002*sin(y*.72+tapeTime*5.)+.012*exp(-abs(fract(tapeTime*.19)-uv.y)*72.);
          vec3 image = texture2D(picture, uv + vec2(wobble,0.)).rgb;
          float luma = dot(image,vec3(.23,.66,.11));
          float lines = .82+.18*cos(uv.y*904.);
          vec3 crt = vec3(.38,1.,.82) * (pow(luma,.65)*1.6+.032*grain)*lines;
          totalEmissiveRadiance = crt + totalEmissiveRadiance * (uv.y<.2 ? .72 : .025);
        }`,
      )
  }
  let due = 0
  const at = new T.Vector3(),
    forward = new T.Vector3()
  return (s, t) => {
    const on =
      s.past ||
      s.inserted ||
      ['gain', 'audio', 'roll'].includes(s.step) ||
      (s.listened && s.step === 'cover')
    world.crt.getWorldPosition(at).sub(camera.position)
    active.value = on && at.lengthSq() < 12 && camera.getWorldDirection(forward).dot(at) > 0 ? 1 : 0
    if (!active.value || t < due || missing(s)) return
    time.value = t
    due = t + 1 / 12
    const previous = renderer.getRenderTarget()
    world.crt.visible = false
    renderer.setRenderTarget(frame)
    renderer.render(scene, recorder)
    renderer.setRenderTarget(previous)
    world.crt.visible = true
  }
}
