const {chromium}=require('playwright')
const {mkdirSync}=require('node:fs')
async function run(){
 const server=await (await import('vite')).createServer({server:{host:'127.0.0.1',port:5184,strictPort:true,hmr:false,watch:null}})
 await server.listen()
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try {
 const p=await b.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',console.error)
 await p.route('**/src/main.js*',async route=>{
 const response=await route.fetch()
 const body=(await response.text())+`
 window.photo = (eye,aim) => {
  document.getElementById('menu').hidden=true
  camera.position.fromArray(eye)
  camera.lookAt(...aim)
  camera.fov=65
  camera.updateProjectionMatrix()
  scene.updateMatrixWorld(true)
  // Warm up the materials visible from this camera before reading the canvas.
  lens.render(state)
  lens.render(state)
  return renderer.domElement.toDataURL('image/jpeg',.92)
 }`
 await route.fulfill({response,body})
 })
 await p.goto('http://127.0.0.1:5184/')
 await p.waitForFunction(()=>window.photo && !document.getElementById('start').disabled,null,{timeout:120000})
 mkdirSync('docs/rooms',{recursive:true})
 for(const [name,eye,aim] of [
 ['operator',[-.7,1.58,-.38],[-1.23,.99,-2.86]],
 ['archive',[-4.68,1.58,1.43],[-7.24,1.1,-1.2]],
 ['service',[5.83,1.59,1.84],[8.04,1.12,-1.26]]]){
 const photo=await p.evaluate(([eye,aim])=>window.photo(eye,aim),[eye,aim])
 require('node:fs').writeFileSync('docs/rooms/'+name+'-'+process.argv[2]+'.jpg',Buffer.from(photo.split(',')[1],'base64'))
 }
 }finally{await b.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
