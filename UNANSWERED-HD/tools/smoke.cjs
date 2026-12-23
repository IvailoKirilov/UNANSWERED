const assert = require('node:assert/strict')
const { chromium } = require('playwright')

// Inject only into the Vite response. No shortcuts ship in the game.
// Only the view direction and elapsed simulation steps are automated.
// Never assign player coordinates, inventory, puzzle progress or door positions.
function approach(id) {
  const {player,world,walk,resetInput,keys,press,target,scene,camera,turnTo} = window.qa
  function go(x,z) {
    resetInput()
    keys.add('KeyW')
    for (let i=0;i<200;i++) {
      const dx=x-player.x, dz=z-player.z
      if (Math.hypot(dx,dz)<.055) break
      turnTo(Math.atan2(-dx,-dz))
      walk(.035)
    }
    keys.delete('KeyW')
    resetInput()
    if (Math.hypot(x-player.x,z-player.z)>.1)
      throw Error('Blocked going to '+id+' via '+[x,z]+' at '+player.toArray())
  }
  function use(expected,x,y,z) {
    scene.updateMatrixWorld(true)
    camera.lookAt(x,y,z)
    const hit = target()
    if (hit!==expected) throw Error('Expected '+expected+' hit '+hit+' from '+player.toArray())
    press()
  }
  const stops = {
    phone:[-2.85,-1.34,-2.85,.85,-2.51],terminal:[-2.62,-1.55,-2.62,1,-3],
    paper:[-2.14,-1.36,-2.14,.77,-2.62],radio:[-.4,-.54,-.44,.86,-2.48],
    printer:[1.69,-1.35,1.69,.92,-2.67],bed:[2.25,-.93,3.3,.51,-1.22],
    door:[1,1.93,1,1.03,3.27],records:[-6.64,-1.58,-6.64,1,-3],
    maintenance:[-6.64,1.64,-6.64,.94,3],tv:[-6.25,0,-7.63,1.04,0],
    parts:[6.65,-1.5,6.65,1,-3],module:[7.74,1.92,9.23,1.46,1.92],
    map:[7.74,0,9.37,1.27,0]
  }
  const [x,z,...aim] = stops[id]
  const zone = n=>n < -4 ? -1 : n > 4 ? 1 : 0
  const from = zone(player.x), to = zone(x)
  function pass(side,inside) {
    const entry = side<0 ? 5.85 : 6.15
    go(side*(inside?entry:2.52),side*.96)
    const gate = world.gates.doors.find(d=>d.sign===side)
    if (!gate.open) {
      use(gate.id,side*4,1.42,side*.96)
      world.gates.update(1,player)
    }
    go(side*(inside?2.52:entry),side*.96)
  }
  if (!from) go(player.x,.12)
  if (from && from!==to) pass(from,true)
  if (from!==to && to) {
    if (from) go(0,.12)
    go(to*2.52,.12)
    pass(to,false)
  }
  if (!to) {
    if (from) go(from*2.52,.12)
    go(x,.12)
  }
  go(x,z)
  use(id,...aim)
}

function drive([valid, signed, send, first]) {
  const { state: s, flush, open, current } = window.qa
  const f = document.getElementById('commands')
  const button = k => f.querySelector('[data-do="' + k + '"]')
  const click = k => button(k).click()
  const submit = () => f.requestSubmit()
  const check = (v, msg) => { if (!v) throw Error(s.step + ' ' + msg) }
  flush()
  for (let i = 0; i < 80 && s.step !== 'end'; i++) {
    const id = s.step
    const energy = s.energy
    if (id === 'hello') {
      open('door')
      check(!button('remote') && !f.querySelector('input'), 'early exit')
      document.getElementById('back').click()
    }
    if (id === 'drawing') {
      const logs = JSON.stringify(s.logs)
      open('tv')
      click('play')
      flush()
      check(s.past === 1, 'replay')
      open('tv')
      click('stop')
      flush()
      check(s.step === id && JSON.stringify(s.logs) === logs, 'stop')
    }
    if (id === 'callback' && signed) {
      open('printer')
      click('drawer')
      click('get')
      click('roll')
      document.getElementById('back').click()
      check(s.key && s.rollFound, 'key')
    }
    if (id === 'leave' && signed) {
      open('printer')
      click('copy')
    }
    open(current())
    if (first && id === 'hello') {
      const inspect = document.getElementById('inspect')
      check(!inspect.hidden, 'missing model')
      inspect.click()
      const rotate = document.getElementById('rotate')
      rotate.value = '46'
      rotate.dispatchEvent(new Event('input'))
      inspect.click()
    }
    if (id === 'partner') click('expand')
    for (const [name, value] of Object.entries(valid[id] || {})) {
      const field = f.elements.namedItem(name)
      if (!field) continue
      field.value = name === 'proof' ? 'Изключване' : value
      const input = field instanceof RadioNodeList ? field[0] : field
      for (const type of ['input','change']) input.dispatchEvent(new Event(type,{bubbles:true}))
    }
    if (button('talk')) return id
    if (id.startsWith('play')) {
      click('load' + id.at(-1))
      click('play')
    } else switch (id) {
      case 'spare': click('flipB'); click('takeB'); break
      case 'install': click('fit'); submit(); break
      case 'sign': click(signed ? 'sign' : 'wait'); break
      case 'falseSign': click('sign'); break
      case 'jam': click('right'); click('right'); submit(); break
      case 'plate':
      case 'drawing':
        // Рафтът се играе върху 3D обекта, не в панела.
        document.getElementById('back').click()
        const piece = k => document.querySelector('[data-part="' + k + '"]')
        const key = type => piece('plate').dispatchEvent(new KeyboardEvent(type,{code:'KeyE',bubbles:true,cancelable:true}))
        piece('shelf').click()
        check(s.step === id,'no plate')
        if (id === 'drawing') piece('folder').click()
        key('keydown')
        key('keyup')
        piece('shelf').click()
        check(s.step === id,'released plate')
        key('keydown')
        piece('shelf').click()
        break
      case 'roll':
        click('drawer')
        if (!s.key) click('get')
        if (!s.rollFound) click('roll')
        submit()
        break
      case 'returned': click('bad'); submit(); break
      case 'report':
        for (const c of [...f.querySelectorAll('[name=strike]')].slice(0,3)) c.click()
        submit()
        break
      case 'timeline':
        for (let j=0;j<3;j++) { click('card'+j); click('slot'+j) }
        submit()
        check(s.step === id && s.energy === energy,'wrong order')
        ;[2,0,1].forEach((n,j) => {
          if (signed) {
            const dataTransfer = new DataTransfer()
            const drag = (el,type) => el.dispatchEvent(new DragEvent(type,{bubbles:true,dataTransfer}))
            drag(button('card'+n),'dragstart')
            drag(button('slot'+j),'dragover')
            drag(button('slot'+j),'drop')
          } else { click('card'+n); click('slot'+j) }
        })
        submit()
        break
      case 'cover':
        click('key')
        check(!f.querySelector('.secondSheet'),'revealed early')
        click('overlay')
        check(f.querySelector('.secondSheet'),'missing diagram')
        submit()
        break
      case 'finalLink':
        submit()
        f.elements.level.value=6
        f.elements.level.dispatchEvent(new Event('input',{bubbles:true}))
        check(!button('green') && s.energy===40,'stale probe')
        f.elements.level.value=7
        f.elements.level.dispatchEvent(new Event('input',{bubbles:true}))
        submit()
        click('green')
        break
      case 'decision':
        click('cancel')
        if (send) {
          flush()
          check(s.step === 'remote' && s.energy === 40,'cancel')
          open('terminal')
          click('return')
          click('send')
        }
        break
      case 'remote': click('remote'); break
      case 'local':
        submit()
        check(s.step === id && s.energy === 15,'selector reset')
        for (let j=0;j < -valid.local.notch;j++)
          f.dispatchEvent(new WheelEvent('wheel',{deltaY:-1,bubbles:true}))
        submit()
        break
      default: submit()
    }
    check(s.step !== id,document.getElementById('response').textContent)
    flush()
  }
  check(s.step === 'end' && s.energy === 0 && s.signed === signed && s.copies === signed,'result')
  check(document.getElementById('speech').hidden, 'voice before threshold')
  for (const code of ['KeyF', 'KeyE']) window.dispatchEvent(new KeyboardEvent('keydown',{code}))
  return s.ending
}

async function main() {
  const { valid } = await import('./answers.js')
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args:['--no-sandbox','--enable-unsafe-swiftshader']
  })
  const p = await browser.newPage({viewport:{width:1366,height:768}})
  try {
    const errors = []
    const report = e => { errors.push(String(e)); console.error(e) }
    p.on('pageerror', report)
    p.on('console', m => { if (m.type() === 'error') report(m.text()) })
    await p.addInitScript(() => {
      localStorage.setItem('unanswered.hd.settings.62',JSON.stringify({quality:'0.55'}))
      const add = EventTarget.prototype.addEventListener
      window.bindCount = 0
      EventTarget.prototype.addEventListener = function(...args) {
        if (this === window || this === document || this instanceof HTMLElement && this.id)
          window.bindCount++
        return add.apply(this,args)
      }
      HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('fallback'))
    })
    await p.route('**/favicon.ico',r => r.fulfill({status:204}))
    await p.route('**/src/main.js*',async route => {
      const response = await route.fetch()
      const body = (await response.text()).replace('updateMonitor(state, elapsed)', `
        if (window.quick) return
        renderer.info.autoReset = false
        renderer.info.reset()
        updateMonitor(state, elapsed)`).replace('lens.render(state)',`
        lens.render(state)
        if (game.running && !game.busy && !window.quick) {
          samples.push(performance.now())
          if (samples.length === 6) {
            window.stats = {calls:renderer.info.render.calls,...renderer.info.memory,
              heapMB:Math.round(performance.memory.usedJSHeapSize/1e6),
              fps:5000/(samples[5]-samples[0])}
            window.quick=true
          }
        }`) + `
        const samples=[]
        window.qa={state,player,world,walk,resetInput,keys,press,target,scene,camera,
          turnTo(angle){yaw=angle;pitch=0},
          open:${approach.toString()},current:()=>steps[state.step][0],
          flush(){
            if (transition) transport(2)
            for(let i=0;game.busy && eventName!=='leave' && i<80;i++){lineTime=10;advance()}
          }
        }`
      await route.fulfill({response,body})
    })
    await p.goto(process.env.BASE_URL || 'http://127.0.0.1:5182/')
    let baseline
    for (let n=0;n<4;n++) {
      await p.waitForFunction(()=>window.qa && !document.getElementById('start').disabled,null,{timeout:120000})
      const count = await p.evaluate(()=>window.bindCount)
      baseline ??= count
      assert.equal(count,baseline)
      assert.deepEqual(await p.evaluate(()=>{
        const s=window.qa.state
        return [s.step,s.energy,s.done.length,s.bag.length,Object.keys(s.logs).length,s.key,s.ending]
      }),['hello',100,0,1,1,false,''])
      await p.locator('#start').click()
      await p.evaluate(()=>window.qa.flush())
      await p.waitForFunction(()=>window.quick,null,{timeout:120000})
      console.log(n,count,await p.evaluate(()=>window.stats))
      if (!n) {
        await p.keyboard.press('i')
        await p.locator('#hint').click()
        const first = await p.locator('#entry').textContent()
        await p.locator('#hint').click()
        assert.notEqual(await p.locator('#entry').textContent(),first)
        assert.equal(await p.evaluate(()=>window.qa.state.energy),100)
        await p.locator('#duty').click()
        assert.equal(await p.locator('.occupied').getAttribute('data-room'),'Операторска')
        assert.equal(await p.locator('#recordsDoor').textContent(),'Затворено')
        assert.equal(await p.locator('#serviceDoor').textContent(),'Затворено')
        if (process.env.PLAN_IMAGE) await p.screenshot({path:process.env.PLAN_IMAGE})
        await p.locator('#findFile').fill('МОСТА')
        await p.keyboard.press('Enter')
        assert.equal(await p.locator('#entry mark').textContent(), 'моста')
        await p.locator('#pin').click()
        await p.locator('#pins').click()
        await p.locator('#items span').click()
        if (await p.locator('#log output').count()) {
          assert.match(await p.locator('#log output').textContent(), /target = span.*capture → #log.*bubble → #items.*stopPropagation/s)
          await p.locator('#duty').click()
          assert.match(await p.locator('#log output').textContent(), /bubble → #log/)
        }
        await p.locator('#findFile').fill('06-117')
        assert.ok(await p.locator('#noFiles').isVisible())
        await p.locator('#close').click()
      }
      const send = n%2 === 0
      const signed = n<2
      for (let j=0;j<5;j++) {
        const step = await p.evaluate(drive,[valid,signed,send,n===0])
        if (j === 4) {
          assert.equal(step,send?'Answered':'Unanswered')
          await p.locator('#speech').waitFor({state:'visible'})
          assert.equal(await p.locator('#speaker').textContent(),send?'Външен диспечер':'Непознат')
          await p.locator('#menu.complete').waitFor()
          console.log({signed,step})
          break
        }
        assert.equal(step,['test','reply','callback','emergency'][j])
        if (!j) assert.ok(await p.locator('#bag.new').count())
        const talk = p.locator('#talk')
        if (!n && !j) {
          await talk.click()
          assert.match(await p.locator('#response').textContent(),/кратко/)
        }
        await talk.hover()
        await p.mouse.down()
        await p.waitForTimeout(720)
        await p.mouse.up()
      }
      if (n<3) await Promise.all([p.waitForEvent('load'),p.locator('#restart').click()])
    }
    assert.deepEqual(errors,[])
  } catch (e) {
    console.error(await p.evaluate(()=>[window.qa?.state.step,document.getElementById('commands')?.innerText]))
    throw e
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
