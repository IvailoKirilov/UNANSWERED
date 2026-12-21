import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Linear scene colour and depth shared by all effects. No second geometry pass.
export function optics(renderer, scene, camera) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType
  const frame = new T.WebGLRenderTarget(1, 1, {
    type,
    samples: hdr ? Math.min(renderer.capabilities.maxSamples, 4) : 0,
    depthTexture: new T.DepthTexture(1, 1),
  })
  const surface = () => new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false })
  const obscurance = surface(),
    light = surface(),
    haze = surface(),
    wide = surface()
  const params = {
    source: { value: frame.texture },
    depth: { value: frame.depthTexture },
    shadowing: { value: obscurance.texture },
    glow: { value: haze.texture },
    aura: { value: wide.texture },
    pixel: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    world: { value: camera.matrixWorld },
    film: { value: 0 },
    focus: { value: 0 },
    fast: { value: false },
  }
  const common = `
 varying vec2 uv0;
 uniform vec2 pixel,lens;
 uniform sampler2D source,depth,shadowing,glow,aura;
 uniform mat4 world;
 uniform float film,focus;
 uniform bool fast;
 float distanceAt(vec2 uv){return 1.0/(40.-39.975*texture2D(depth,uv).r);}
 vec3 positionAt(vec2 uv){return vec3((uv*2.-1.)*lens,-1.)*distanceAt(uv);}
 float noiseValue(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 `
  function pass(code, uniforms = params) {
    const quad = new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: common + code,
      }),
    )
    return (target) => {
      renderer.setRenderTarget(target)
      quad.render(renderer)
    }
  }
  // Select the neighbouring sample on the same side of each depth break.
  const ao = pass(`
 vec3 slope(vec2 d,vec3 p){
 vec3 a=positionAt(uv0+d)-p,b=p-positionAt(uv0-d);
 return abs(a.z)<abs(b.z)?a:b;
 }
 void main(){
 vec3 p=positionAt(uv0);
 vec3 n=normalize(cross(slope(vec2(pixel.x,0.),p),slope(vec2(0.,pixel.y),p))+vec3(0.,0.,1e-8));
 float a=noiseValue(floor(gl_FragCoord.xy))*6.283;
 vec2 dir=vec2(cos(a),sin(a));
 float sum=0.;
 for(int i=0;i<16;i++){
 float r=(float(i)+1.)/16.;
 vec3 v=positionAt(uv0+dir*(.002+.16*r*r)/(-p.z*lens))-p;
 float d2=dot(v,v);
 sum+=max(0.,dot(n,v)*inversesqrt(d2+.000002)-.085)*max(0.,1.-d2*9.);
 dir=mat2(-.737,.675,-.675,-.737)*dir;
 }
 gl_FragColor=vec4(exp(-sum*.255),-p.z/(1.-p.z),0.,1.);
 }`)
  function down(input, bright) {
    return pass(
      `
 uniform sampler2D feed;
 uniform vec2 stepSize;
 void main(){
 vec3 c=vec3(0.);
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
 vec3 v=texture2D(feed,uv0+vec2(float(x),float(y))*stepSize).rgb;
 ${bright ? 'v*=smoothstep(.24,1.3,max(max(v.r,v.g),v.b));' : ''}
 c+=min(v,vec3(9.))*(x==0?2.:1.)*(y==0?2.:1.);
 }
 gl_FragColor=vec4(c*.0625,1.);
 }`,
      {
        feed: { value: input.texture },
        stepSize: {
          get value() {
            return new T.Vector2(1.35 / input.width, 1.35 / input.height)
          },
        },
      },
    )
  }
  const bright = down(frame, true),
    blur = down(light, false),
    diffuse = down(haze, false)
  const present = pass(`
 // March along the reflected view ray only on exposed floor and varnished desktop.
 // Keep the environment probe when the reflected object is outside the viewport.
 vec3 polish(vec3 p, vec3 base) {
   vec3 pos=(world*vec4(p,1.)).xyz;
   bool table=abs(pos.y-.74743)<.004 && pos.z < -2.29 && abs(pos.x)<3.01;
   bool plank=abs(pos.y+.001)<.003 && (abs(pos.x-.09)>1.307 || abs(pos.z+.141)>1.752);
   if(!table&&!plank)return base;
   vec3 n=vec3(world[0].y,world[1].y,world[2].y);
   vec3 ray=reflect(normalize(p),n);
   float slope=dot(ray,n);
   if(slope<.025||slope>.94)return base;
   vec3 result=base;
   float jitter=noiseValue(gl_FragCoord.xy)-.5;
   float stepScale=table?.004:.010;
   for(int i=1;i<=16;i++){
     float index=float(i)+.52*jitter;
     float travel=.012+index*index*stepScale;
     vec3 q=p+ray*travel;
     if(q.z>-.04)break;
     vec2 st=.5-.5*q.xy/(q.z*lens);
     vec2 edge=min(st,1.-st);
     if(min(edge.x,edge.y)<.001)break;
     float gap=-q.z-distanceAt(st);
     if(gap>0. && gap<.021+stepScale*index*3.){
       float visibility=smoothstep(.0,.075,min(edge.x,edge.y))*(1.-smoothstep(10.,16.,index));
       vec2 r=pixel*(1.+travel*(table?6.:10.));
       vec3 col=texture2D(source,st+r).rgb+texture2D(source,st-r).rgb+texture2D(source,st+vec2(-r.x,r.y)).rgb+texture2D(source,st+vec2(r.x,-r.y)).rgb;
       result+=min(col*.25,vec3(1.3))*visibility*(.04+pow(1.-slope,4.)*.29)*(table?1.:.64);
       break;
     }
   }
   return result;
 }
 // Integrate light through the finite window opening up to the nearest surface.
 vec3 mist(vec3 ray,float limit){
 vec3 dir=mat3(world)*ray;
 vec3 o=world[3].xyz;
 float l=min(limit,7.),v=0.,warm=0.;
 vec3 endPoint=o+dir*l;
 // Reject segments entirely outside both the task lamp and moonlight volumes.
 vec2 q0=o.xy+vec2(-.42,.47)*(o.z+3.46);
 vec2 q1=endPoint.xy+vec2(-.42,.47)*(endPoint.z+3.46);
 bool moon=all(lessThan(min(q0,q1),vec2(2.54,2.23))) && all(greaterThan(max(q0,q1),vec2(-2.54,.87)));
 bool lamp=min(o.x,endPoint.x)<-1.0 && max(o.x,endPoint.x)>-2.7 &&
           min(o.z,endPoint.z)<-2.05 && min(o.y,endPoint.y)<1.55 && max(o.y,endPoint.y)>.8;
 if(!moon&&!lamp)return vec3(0.);
 float jitter=noiseValue(gl_FragCoord.xy);
 for(int i=0;i<10;i++){
 vec3 p=o+dir*(l*(float(i)+jitter)*.1);
 if(moon){
 float z=p.z+3.46;
 vec2 q=p.xy+vec2(-.42,.47)*z;
 float k=smoothstep(.04,.19,z)*exp(-max(0.,z)*.74);
 k*=1.-smoothstep(2.16,2.54,abs(q.x));
 k*=1.-smoothstep(.43,.68,abs(q.y-1.55));
 v+=k*(.16+.84*smoothstep(.01,.19,abs(sin(q.x*2.618))));
 }
 if(lamp){
 vec3 b=p-vec3(-1.905,1.25,-2.889);
 warm+=(1.-smoothstep(.0,.51,length(b.xz+vec2(.34,-.37)*(-b.y))))*smoothstep(.02,.19,-b.y)*smoothstep(-.77,-.32,b.y);
 }
 }
 return l*.1*(v*(film==4.?vec3(.12,.011,.002):vec3(.005,.017,.032))+warm*vec3(.15,.06,.015));
 }
 void main(){
 vec3 p=positionAt(uv0);
 float z=-p.z/(1.-p.z),occ=0.,weight=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 a=texture2D(shadowing,uv0+pixel*vec2(float(i),float(j))*2.).rg;
 float w=1./(.004+abs(a.g-z));
 occ+=w*a.r;weight+=w;
 }
 vec3 c=texture2D(source,uv0).rgb;
 // Focus through the rain on nearby equipment. Keep the sill and window frame sharp.
 float outside=smoothstep(4.5,10.,-p.z)*smoothstep(3.55,5.,-(world*vec4(p,1.)).z);
 if(!fast && outside>.001){
   vec3 soft=c*2.;
   float total=2.;
   for(int i=0;i<8;i++){
     float a=float(i)*2.39996;
     vec2 st=uv0+vec2(cos(a),sin(a))*pixel*(.8+float(i)*.19)*outside;
     float w=smoothstep(3.5,5.,distanceAt(st));
     soft+=texture2D(source,st).rgb*w;
     total+=w;
   }
   c=mix(c,soft/total,outside*.87);
   c=mix(c,film==4.?vec3(.12,.018,.009):vec3(.064,.12,.17),outside*.17);
 }
 if(focus>0.){
   float radius=3.*smoothstep(.18,1.35,abs(-p.z-focus));
   vec2 d=pixel*radius;
   c=(c*2.+texture2D(source,uv0+d).rgb+texture2D(source,uv0-d).rgb+
       texture2D(source,uv0+vec2(d.x,-d.y)).rgb+texture2D(source,uv0+vec2(-d.x,d.y)).rgb)/6.;
 }
 if(!fast) c=polish(p,c);
 c*=mix(1.,occ/weight,.96*(1.-smoothstep(4.,10.,-p.z)));
 c+=texture2D(glow,uv0).rgb*.085+texture2D(aura,uv0).rgb*.16;
 if(!fast) c+=mist(p/-p.z,-p.z);
 // Soft highlight shoulder and a cooler shadow response.
 float luminance=dot(c,vec3(.2126,.7152,.0722));
 c*=mix(vec3(.97,1.055,1.105),vec3(1.055,1.015,.97),smoothstep(.025,.55,luminance));
 c=max(vec3(0.),c)*1.22;
 c=(c*(2.15*c+.22))/(c*(2.10*c+.85)+.31);
 c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.91);
 c+=vec3(.00065,.0012,.0016);
 c*=1.-.26*dot(uv0-.5,uv0-.5);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(noiseValue(gl_FragCoord.xy)-.5)*.009;
 }`)
  let focusEnabled = true
  function resize(quality) {
    focusEnabled = quality >= .75
    // Keep the lamp glow and colour grade on the school preset. Save the
    // reflection and fog ray marches for the two higher resolutions.
    params.fast.value = !focusEnabled
    const samples = hdr && quality === 1 ? Math.min(renderer.capabilities.maxSamples, 4) : 0
    if (frame.samples !== samples) {
      frame.dispose()
      frame.samples = samples
    }
    const { width: w, height: h } = renderer.domElement
    frame.setSize(w, h)
    for (const [target, div] of [
      [obscurance, focusEnabled ? 2 : 4],
      [light, 4],
      [haze, 8],
      [wide, 16],
    ])
      target.setSize(Math.ceil(w / div), Math.ceil(h / div))
    params.pixel.value.set(1 / w, 1 / h)
    params.lens.value.set(
      1 / camera.projectionMatrix.elements[0],
      1 / camera.projectionMatrix.elements[5],
    )
  }
  const pane = new T.Box3(new T.Vector3(-2.45, .85, -3.55), new T.Vector3(2.45, 2.25, -3.45))
  const view = new T.Frustum(), projection = new T.Matrix4()
  const exterior = scene.getObjectByName('exterior')
  function render(s) {
    camera.updateMatrixWorld()
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    view.setFromProjectionMatrix(projection)
    exterior.visible = camera.position.z < -3.48 || view.intersectsBox(pane)
    params.film.value = s.past
    params.focus.value = focusEnabled ? camera.userData.focus || 0 : 0
    params.lens.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
    renderer.setRenderTarget(frame)
    renderer.render(scene, camera)
    ao(obscurance)
    bright(light)
    blur(haze)
    diffuse(wide)
    present(null)
  }
  return { resize, render }
}
