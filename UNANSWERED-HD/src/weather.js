import * as T from 'three'

// Positions store independent random seeds. All motion runs on the GPU.
export function weather(scene, windowFrame) {
  const time = { value: 0 }, storm = { value: 0 }, height = { value: 720 }
  const burst = { value: -10 }
  const origin = { value: new T.Vector3() }
  const drops = []
  function layer(parent, count, rain, vertexShader, fragmentShader) {
    const geometry = new T.BufferGeometry()
    const seeds = new Float32Array(count * (rain ? 6 : 3))
    for (let i = 0; i < seeds.length; i++) {
      seeds[i] = rain && i % 6 >= 3 ? seeds[i - 3] : Math.random()
    }
    geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { time, storm, height, burst, origin },
      vertexShader: 'uniform float time, storm, height; varying vec3 light;\n' + vertexShader,
      fragmentShader: 'varying vec3 light;\n' + fragmentShader,
    })
    const cloud = rain ? new T.LineSegments(geometry, material) : new T.Points(geometry, material)
    cloud.raycast = () => {}
    cloud.frustumCulled = false
    if (rain) drops.push(cloud)
    parent.add(cloud)
  }

  layer(scene, 1950, false, `
    void main() {
      float seed = position.x * 671.;
      float phase = time * (.29 + .19 * sin(seed)) + seed;
      vec3 p = position * vec3(7.,2.65,5.9) - vec3(3.5,-.22,3.18);
      p += vec3(.16*sin(phase)+.055*cos(2.4*phase+p.z),
                .095*cos(phase*1.35)+.021*sin(time*1.42+seed),
                .13*sin(phase*.82+p.x));
      vec4 view = modelViewMatrix * vec4(p,1.);
      gl_Position = projectionMatrix * view;
      float z = max(.1,-view.z);
      float depth = p.z + 3.46;
      vec2 pane = p.xy + vec2(-.42,.47)*depth;
      float beam = exp(-.72*depth)*(1.-smoothstep(.48,.86,abs(pane.y-1.89)))
                   *(1.-smoothstep(2.1,2.5,abs(pane.x)))*smoothstep(.05,.4,abs(sin(pane.x*2.618)));
      vec3 b = p-vec3(-1.995,1.26,-2.79);
      float lamp = exp(-7.*dot(b,b));
      float size = (.0026+.003*sin(seed)*sin(seed))*height/z;
      gl_PointSize = clamp(size,1.6,13.);
      vec3 tint = mix(vec3(.39,.73,1.),vec3(1.,.11,.03),storm);
      light = (tint*(.026+.82*beam)+vec3(1.,.52,.16)*lamp)
              *(.62+.36*sin(phase*2.))*smoothstep(.19,.62,z)*min(1.,size*.47);
    }`, `
    void main(){
      vec2 q = gl_PointCoord*2.-1.;
      float r = dot(q,q);
      gl_FragColor = vec4(light,exp(-4.8*r)*(1.-smoothstep(.6,1.,r)));
    }`)

  layer(windowFrame, 2400, true, `
    void main(){
      float tail = float(gl_VertexID % 2);
      float seed = position.x * 53. + position.z * 77.;
      float speed = 3.4 + 2.1*sin(seed);
      float t = time * (1.-2.*storm);
      float y = fract(position.y-t*speed/3.6)*3.6;
      float gust = .14+.065*sin(time*.8+position.z*2.);
      float h = y + tail*speed*.021;
      vec3 p = vec3(position.x*8.-4.+gust*(h-1.8),h,-.16-4.*position.z);
      gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
      light = mix(vec3(.36,.65,1.),vec3(1.,.18,.08),storm)
              *(.13-.11*tail)*exp(-position.z*2.8)*(.65+.35*cos(seed));
    }`, 'void main(){ gl_FragColor=vec4(light,1.); }')

  // A short puff of disturbed dust escapes from the seam as a container opens.
  layer(scene, 175, false, `
    uniform float burst;
    uniform vec3 origin;
    void main() {
      float t = time-burst-position.z*.22;
      float age = clamp(t/(1.3+position.x*1.6),0.,1.);
      vec3 p = origin;
      float side = sign(-origin.z);
      p.x += (position.x-.5)*(.71+.34*age);
      p.y += (.13+position.y*.25)*(1.-exp(-4.*age))-.44*age*age;
      p.z += side*(.18+.48*position.z)*(1.-exp(-6.*age));
      p.x += .048*age*sin(3.*t+position.y*14.);
      vec4 view = modelViewMatrix*vec4(p,1.);
      gl_Position = projectionMatrix*view;
      gl_PointSize = clamp(.004*height/max(.3,-view.z),1.5,8.);
      light = mix(vec3(.82,.43,.27),vec3(.95,.74,.43),step(0.,side))
        *smoothstep(.0,.08,age)*(1.-smoothstep(.18,1.,age))*.36;
    }`, `
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      gl_FragColor=vec4(light,exp(-5.*dot(q,q)));
    }`)
  let drawerOpen = false, lockerOpen = false
  const canvas = document.getElementById('world')
  return (t, state) => {
    if (!state.past && ((!drawerOpen && state.bureau) || (!lockerOpen && state.cabinet))) {
      burst.value = t
      if (!drawerOpen && state.bureau) origin.value.set(-2.14, .79, -2.29)
      else origin.value.set(-1.47, 1.77, 2.75)
    }
    drawerOpen = state.bureau
    lockerOpen = state.cabinet
    height.value = canvas.height
    time.value = t
    for (const cloud of drops) cloud.visible = state.ending !== "Answered"
    storm.value = Number(state.past === 3 || (state.stage >= 8 && !state.ending))
  }
}
