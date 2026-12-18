import { sheet, holdScreen } from './interface.js'
import { audio, mute, tone } from './audio.js'
const $ = (id) => document.getElementById(id)
export function bind(game) {
  const canvas = $('world'),
    log = $('log'),
    items = $('items'),
    keys = game.keys
  let fallback = false,
    locking = false
  function clear() {
    keys.clear()
    game.resetInput()
  }
  function pause() {
    clear()
    if (log.open) log.close()
    if (!game.running) return
    game.running = false
    mute()
    $('hud').hidden = true
    $('menu').hidden = false
    holdScreen(game)
    $('start').textContent = 'Resume shift'
    $('restart').hidden = false
    if (document.pointerLockElement) document.exitPointerLock()
  }
  function start() {
    document.body.classList.remove('paused')
    $('menu').querySelector('details').open = false
    game.running = true
    $('hud').hidden = false
    $('menu').hidden = true
    audio($('sound').value)
    if (document.pointerLockElement !== canvas) {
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
    game.say('Mouse capture blocked. Move to an edge to turn or use arrows. P then Resume retries.')
  }
  $('start').addEventListener('click', start)
  $('restart').addEventListener('click', () => location.reload())
  $('speed').addEventListener('input', (event) => (game.speed = event.target.value * 0.000175))
  $('sound').addEventListener('input', (event) => audio(event.target.value))
  $('sound').addEventListener('change', () => tone(500))
  document.addEventListener('pointerlockerror', unlocked)
  document.addEventListener('pointerlockchange', () => {
    locking = false
    clear()
    if (document.pointerLockElement === canvas) {
      fallback = game.free = false
      if (!game.focus) game.cursor(innerWidth / 2, innerHeight / 2)
      if (!game.running || log.open) document.exitPointerLock()
    } else if (!log.open && !fallback) pause()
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
    items.scrollTop = 0
    const files = Object.keys(game.state.logs)
    let number = files.length
    for (const name of files.reverse()) {
      const b = document.createElement('button')
      b.dataset.name = name
      b.dataset.page = String(number--).padStart(2, '0')
      const span = document.createElement('span')
      span.textContent = name
      b.append(span)
      items.append(b)
    }
    sheet('Current duty', game.goal(), game.state)
  }
  $('close').addEventListener('click', toggleLog)
  log.addEventListener('cancel', (event) => {
    event.preventDefault()
    toggleLog()
  })
  $('done').addEventListener('click', () => {
    $('menu').querySelector('details').open = false
    $('menu').querySelector('summary').focus()
  })
  $('duty').addEventListener('click', () => sheet('Current duty', game.goal(), game.state))
  $('hint').addEventListener('click', () => sheet('Operator handbook', game.goal(true), game.state))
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
    sheet(
      button.dataset.name,
      game.state.logs[button.dataset.name],
      game.state,
      button.dataset.page,
    )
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
    if (event.code === 'KeyE') game.press()
    if (game.focus && ['BracketLeft', 'BracketRight'].includes(event.code))
      game.use(event.code === 'BracketLeft' ? -1 : 1)
    if (event.code === 'KeyQ') game.back()
    keys.add(event.code) // WASD is sampled per frame. F must still be held at activation.
  })
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code)
    if (event.code === 'KeyF' || event.code === 'KeyE') game.cancel()
  })
  // Relative input remains unbounded under Pointer Lock. Embedded viewers can deny it.
  canvas.addEventListener('mousemove', (event) => {
    if (!active()) return
    if (document.pointerLockElement === canvas) game.look(event.movementX, event.movementY)
    else if (fallback) {
      game.cursor(event.clientX, event.clientY)
      if (!game.focus) game.edge(event.clientX, event.clientY)
    }
  })
  // Pointer down starts a sustained transmission. Release or cancellation aborts it.
  canvas.addEventListener('pointerdown', (event) => {
    if (!active() || event.button !== 0) return
    if (fallback) game.cursor(event.clientX, event.clientY)
    game.press()
  })
  window.addEventListener('pointerup', () => {
    game.cancel()
  })
  canvas.addEventListener('pointercancel', clear)
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault()
    if (active()) game.back()
  })
  let lastWheel = -Infinity
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (!active() || !game.focus) return
      event.preventDefault() // The wheel turns a 3D dial without scrolling the document.
      if (!event.deltaY || event.timeStamp - lastWheel < 65) return
      lastWheel = event.timeStamp
      game.use(Math.sign(event.deltaY))
    },
    { passive: false },
  )
  $('fov').addEventListener('change', game.resize)
  $('quality').addEventListener('change', game.resize)
  return pause
}
