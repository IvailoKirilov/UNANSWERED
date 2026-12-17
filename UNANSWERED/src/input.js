import { audio, mute, tone } from './audio.js'
const $ = (id) => document.getElementById(id)
export function bind(game) {
  const canvas = $('world'),
    log = $('log'),
    items = $('items'),
    keys = game.keys
  let fallback = false,
    drag = false,
    locking = false
  function clear() {
    keys.clear()
    drag = false
    game.cancel()
  }
  function pause() {
    clear()
    if (log.open) log.close()
    if (!game.running) return
    game.running = false
    mute()
    $('hud').hidden = true
    $('menu').hidden = false
    $('start').textContent = 'Resume'
    $('restart').hidden = false
    if (document.pointerLockElement) document.exitPointerLock()
  }
  function start() {
    game.running = true
    $('hud').hidden = false
    $('menu').hidden = true
    audio($('sound').value)
    if (!fallback && document.pointerLockElement !== canvas) {
      locking = true
      try {
        canvas.requestPointerLock()?.catch(unlocked)
      } catch {
        unlocked()
      }
    }
  }
  function unlocked() {
    if (!locking) return
    locking = false
    fallback = true
    game.free = true
    game.say('Pointer lock unavailable. Drag to look, click at centre to use. P pauses.')
  }
  $('start').addEventListener('click', start)
  $('restart').addEventListener('click', () => location.reload())
  $('speed').addEventListener('input', (event) => (game.speed = event.target.value * 0.00021))
  $('sound').addEventListener('input', (event) => audio(event.target.value))
  $('sound').addEventListener('change', () => tone(500))
  document.addEventListener('pointerlockerror', unlocked)
  document.addEventListener('pointerlockchange', () => {
    locking = false
    clear()
    if (!document.pointerLockElement && !log.open && !fallback) pause()
  })
  window.addEventListener('blur', pause)
  window.addEventListener('resize', game.resize)

  // The field log releases the mouse. Closing it is a fresh user gesture.
  function toggleLog() {
    if (log.open) {
      log.close()
      if (game.running) start()
      return
    }
    clear()
    log.showModal()
    if (document.pointerLockElement) document.exitPointerLock()
    items.replaceChildren()
    for (const name of Object.keys(game.state.logs)) {
      const b = document.createElement('button')
      b.dataset.name = name
      const span = document.createElement('span')
      span.textContent = name
      b.append(span)
      items.append(b)
    }
    $('entry').textContent = game.goal()
  }
  $('close').addEventListener('click', toggleLog)
  log.addEventListener('cancel', (event) => {
    event.preventDefault()
    toggleLog()
  })
  $('hint').addEventListener('click', () => ($('entry').textContent = game.goal(true)))
  // Capture travels down before the click reaches a nested label.
  log.addEventListener(
    'click',
    (event) => {
      if (event.target.closest('button')) tone(380)
    },
    true,
  )
  // One bubbling listener handles every dynamically added evidence button.
  items.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-name]')
    if (!button) return
    for (const b of event.currentTarget.children) b.classList.toggle('selected', b === button)
    $('entry').textContent = game.state.logs[button.dataset.name]
    event.stopPropagation() // Keep this selection out of the parent reset handler.
  })
  log.addEventListener('click', () => {
    for (const b of items.children) b.classList.remove('selected')
  })
  function active() {
    return game.running && !log.open && !game.busy
  }
  window.addEventListener('keydown', (event) => {
    if (!game.running || event.repeat) return
    if (event.code === 'KeyI' && !game.busy) {
      toggleLog()
      return
    }
    if (!active()) return
    if (event.code === 'KeyP' || (event.code === 'Escape' && fallback)) {
      pause()
      return
    }
    if (event.code === 'KeyQ') game.back()
    keys.add(event.code) // WASD is sampled per frame. F must still be held at activation.
  })
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code)
    if (event.code === 'KeyF') game.cancel()
  })
  let travel = 0
  canvas.addEventListener('mousemove', (event) => {
    if (!active()) return
    if (drag) travel += Math.abs(event.movementX) + Math.abs(event.movementY)
    if (fallback && game.focus) game.cursor(event.clientX, event.clientY)
    else if (!fallback || drag) game.look(event.movementX, event.movementY)
  })
  // Pointer down starts a sustained transmission. Release or cancellation aborts it.
  canvas.addEventListener('pointerdown', (event) => {
    if (!active() || event.button !== 0) return
    drag = true
    travel = 0
    if (fallback && game.focus) game.cursor(event.clientX, event.clientY)
    game.press()
  })
  window.addEventListener('pointerup', () => {
    drag = false
    game.cancel()
  })
  canvas.addEventListener('pointercancel', clear)
  canvas.addEventListener('click', () => {
    if (active() && !(fallback && !game.focus && travel > 5)) game.use()
  })
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault()
    if (active()) game.back()
  })
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (!active() || !game.focus) return
      event.preventDefault() // The wheel turns a 3D dial without scrolling the document.
      if (event.deltaY) game.use(Math.sign(event.deltaY))
    },
    { passive: false },
  )
  return pause
}
