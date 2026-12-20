import { steps } from './game.js'
import { sheet, holdScreen } from './interface.js'
import { audio, mute, menuSound } from './audio.js'
import { bindMenu } from './menu.js'
const $ = (id) => document.getElementById(id)
export function bind(game) {
  const canvas = $('world'),
    log = $('log'),
    items = $('items'),
    keys = game.keys
  game.resume = start
  game.release = () => {
    clear()
    if (document.pointerLockElement) document.exitPointerLock()
  }
  const device = $('device')
  const resetMenu = bindMenu(game)
  let fallback = false,
    locking = false
  function clear() {
    keys.clear()
    game.resetInput()
  }
  function pause() {
    clear()
    locking = false
    if (log.open) log.close()
    if (device.open) game.device.abort()
    game.pauseVoice()
    if (!game.running) return
    game.running = false
    mute()
    $('hud').hidden = true
    $('menu').hidden = false
    holdScreen(game)
    resetMenu()
    $('start').textContent = 'Продължи'
    $('restart').hidden = false
    if (document.pointerLockElement) document.exitPointerLock()
  }
  function start() {
    document.body.classList.remove('paused')
    game.running = true
    $('hud').hidden = false
    $('menu').hidden = true
    audio()
    game.onStart()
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
    game.say('Използвай стрелките за поглед. P и Продължи за нов опит.')
  }
  $('start').addEventListener('click', start)
  document.addEventListener('pointerlockerror', unlocked)
  document.addEventListener('pointerlockchange', () => {
    // Събитието за освобождаване може да пристигне след бързо затваряне на форма.
    if (!document.pointerLockElement && locking) return
    locking = false
    clear()
    if (document.pointerLockElement === canvas) {
      fallback = game.free = false
      game.cursor()
      if (!game.running || log.open || device.open) document.exitPointerLock()
    } else if (!log.open && !device.open && !fallback) pause()
  })
  window.addEventListener('blur', () => {
    pause()
    mute()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause()
      mute()
    }
  })
  // Активността връща подсказката за пауза.
  function activity() {
    game.lastInput = performance.now()
  }
  window.addEventListener('keydown', activity, true)
  window.addEventListener('pointermove', activity)
  window.addEventListener('pointerdown', activity)
  window.addEventListener('wheel', activity, { passive: true })
  window.addEventListener('resize', game.resize)

  // Дневникът освобождава мишката. Затварянето му е нов потребителски жест.
  // Закачаме заглавия. Текстът винаги идва от общия дневник.
  const pinned = new Set()
  let current = null
  let pinsOnly = false
  function compare() {
    $('pinCount').textContent = pinned.size
    filterFiles()
    $('pin').hidden = !current
    $('pin').textContent = pinned.has(current) ? 'Откачи' : 'Закачи'
    $('clippings').replaceChildren()
    for (const b of items.children) b.classList.toggle('pinned', pinned.has(b.dataset.name))
    for (const name of pinned) {
      if (name === current) continue
      const note = document.createElement('section')
      const title = document.createElement('b')
      title.textContent = '◆ ' + name
      note.append(title, game.state.logs[name])
      $('clippings').append(note)
    }
  }
  function showPage(title, text, state, page) {
    current = page ? title : null
    sheet(title, text, state, page)
    compare()
  }
  $('pin').addEventListener('click', (event) => {
    event.stopPropagation() // Keep the evidence selection while changing its pin.
    if (!current) return
    if (pinned.has(current)) pinned.delete(current)
    else pinned.add(current)
    compare()
  })
  // Search only records already collected. Keep their original file numbers.
  const search = $('findFile')
  function filterFiles() {
    const query = search.value.trim().toLowerCase()
    for (const file of items.children) {
      file.hidden =
        (pinsOnly && !pinned.has(file.dataset.name)) ||
        !(file.dataset.page + ' ' + file.dataset.name.toLowerCase()).includes(query)
    }
    $('noFiles').hidden = !!items.querySelector('button:not([hidden])')
  }
  search.addEventListener('input', () => {
    filterFiles()
    items.scrollTop = 0
  })
  function filterByPin(value) {
    pinsOnly = value
    $('pins').setAttribute('aria-pressed', value)
    $('allFiles').setAttribute('aria-pressed', !value)
    filterFiles()
  }
  $('allFiles').addEventListener('click', () => filterByPin(false))
  $('pins').addEventListener('click', () => filterByPin(true))
  let hinted = false
  function toggleLog() {
    if (log.open) {
      menuSound('press')
      log.close()
      if (game.running) start()
      return
    }
    clear()
    hinted = false
    $('hint').textContent = 'Насока'
    menuSound('page')
    log.showModal()
    $('bag').classList.remove('new')
    $('bag').dataset.files = Object.keys(game.state.logs).length
    if (document.pointerLockElement) document.exitPointerLock()
    search.value = ''
    $('noFiles').hidden = true
    items.replaceChildren()
    items.scrollTop = 0
    const files = Object.keys(game.state.logs)
    $('count').textContent = files.length
    filterByPin(false)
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
    showPage('Задача', game.goal(), game.state)
    items.focus()
  }
  $('close').addEventListener('click', toggleLog)
  log.addEventListener('cancel', (event) => {
    event.preventDefault()
    toggleLog()
  })
  $('duty').addEventListener('click', () => showPage('Задача', game.goal(), game.state))
  // A second deliberate click reveals the current step. Reading evidence never requests help.
  $('hint').addEventListener('click', () => {
    showPage(
      hinted ? 'Втора насока' : 'Насока',
      hinted ? steps[game.state.step][3] : game.goal(true),
      game.state,
    )
    hinted = true
    $('hint').textContent = 'Втора насока'
  })
  // Прихващането стига до диалога преди вложения span.
  log.addEventListener(
    'click',
    (event) => {
      if (event.target.closest('button:not(#close)'))
        menuSound(event.target.closest('#pin') ? 'press' : 'page')
    },
    true,
  )
  // Делегиране при изплуване на клика от динамично добавен бутон.
  items.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-name]')
    if (!button) return
    for (const b of event.currentTarget.children) b.classList.toggle('selected', b === button)
    showPage(button.dataset.name, game.state.logs[button.dataset.name], game.state, button.dataset.page)
    event.stopPropagation() // Спираме общото изчистване на избора в родителя.
  })
  log.addEventListener('click', (event) => {
    if (event.target.closest('.filters,#findFile,.sheet')) return
    for (const b of items.children) b.classList.remove('selected')
  })
  function active() {
    return game.running && !log.open && !device.open
  }
  window.addEventListener('keydown', (event) => {
    if (!game.running || device.open || event.repeat) return
    // Typing the letter i in a title must not dismiss the log.
    if (event.target === search) return
    if (event.code === 'KeyI' && !game.busy) {
      toggleLog()
      return
    }
    if (!active()) return
    if (event.code === 'KeyP' || (event.code === 'Escape' && fallback)) {
      pause()
      return
    }
    if (event.code === 'KeyE') {
      game.press()
      return
    }
    if (game.busy) return
    keys.add(event.code)
  })
  window.addEventListener('keyup', (event) => keys.delete(event.code))
  canvas.addEventListener('mousemove', (event) => {
    if (!active() || game.busy) return
    if (document.pointerLockElement === canvas) game.look(event.movementX, event.movementY)
    else if (fallback) game.edge(event.clientX, event.clientY)
  })
  canvas.addEventListener('pointerdown', (event) => {
    if (active() && event.button === 0) game.press()
  })
  canvas.addEventListener('contextmenu', (event) => event.preventDefault())
  $('fov').addEventListener('change', game.resize)
  $('quality').addEventListener('change', game.resize)
  return pause
}
