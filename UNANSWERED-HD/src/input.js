import { steps } from './game.js'
import { sheet, holdScreen, orientPlan } from './interface.js'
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
    // A stopped reconstruction can remove notes pinned while the tape was running.
    for (const name of pinned)
      if (!Object.hasOwn(game.state.logs,name)) pinned.delete(name)
    // Нов запис или поправка на вече видян лист, например този от 18.11.
    const changes = Object.keys(game.state.logs).filter(name => seen[name] !== game.state.logs[name])
    $('bag').classList.toggle('new', changes.length > 0)
    $('bag').dataset.files = changes.length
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
  let seen = { ...game.state.logs }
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
  // Търсим само в събраните записи. Текстът остава обикновен текст дори при търсене на HTML.
  const search = $('findFile')
  function highlight(node, text, query) {
    node.replaceChildren()
    const lower = text.toLowerCase()
    let start = 0
    while (query) {
      const index = lower.indexOf(query, start)
      if (index < 0) break
      const mark = document.createElement('mark')
      mark.textContent = text.slice(index, index + query.length)
      node.append(text.slice(start, index), mark)
      start = index + query.length
    }
    node.append(text.slice(start))
  }
  function filterFiles() {
    const query = search.value.trim().toLowerCase()
    for (const file of items.children) {
      const { name, page } = file.dataset
      const text = game.state.logs[name]
      file.hidden =
        (pinsOnly && !pinned.has(name)) ||
        ![page, name, text].some(value => value.toLowerCase().includes(query))
      if (!file.hidden) highlight(file.firstElementChild, name, query)
    }
    if (current) {
      highlight($('subject'), current, query)
      highlight($('entry'), game.state.logs[current], query)
    }
    $('noFiles').hidden = !!items.querySelector('button:not([hidden])')
  }
  search.addEventListener('input', () => {
    filterFiles()
    items.scrollTop = 0
  })
  search.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || event.repeat) return
    const match = items.querySelector('button:not([hidden])')
    if (!match) return
    match.focus()
    match.click()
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
    orientPlan(game.position())
    if (document.pointerLockElement) document.exitPointerLock()
    search.value = ''
    current = null
    if (trace) trace.textContent = 'Избери запис и проследи click.'
    $('noFiles').hidden = true
    items.replaceChildren()
    items.scrollTop = 0
    const files = Object.keys(game.state.logs)
    $('count').textContent = files.length
    let number = files.length
    for (const name of files.reverse()) {
      const b = document.createElement('button')
      b.classList.toggle('fresh', seen[name] !== game.state.logs[name])
      b.dataset.name = name
      b.dataset.page = String(number--).padStart(2, '0')
      const span = document.createElement('span')
      span.textContent = name
      b.append(span)
      items.append(b)
    }
    seen = { ...game.state.logs }
    filterByPin(false)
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
  // Показваме реалните фази в съществуващите обработчици само при ?debug=1.
  const trace = new URLSearchParams(location.search).get('debug') === '1'
    ? document.createElement('output') : null
  if (trace) items.parentElement.append(trace)
  function traceClick(event) {
    if (!trace) return
    if (event.eventPhase === Event.CAPTURING_PHASE)
      trace.textContent = 'click · target = ' + event.target.localName + '\ncurrentTarget'
    const phase = event.eventPhase === Event.CAPTURING_PHASE ? 'capture' : 'bubble'
    trace.append('\n' + phase + ' → #' + event.currentTarget.id)
    if (event.cancelBubble) trace.append(' · stopPropagation()')
  }
  // Прихващането стига до диалога преди вложения span.
  log.addEventListener(
    'click',
    (event) => {
      traceClick(event)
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
    traceClick(event)
  })
  log.addEventListener('click', (event) => {
    traceClick(event)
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
      if (game.busy) game.press()
      else game.stage.keydown(event)
      return
    }
    if (game.busy) return
    keys.add(event.code)
  })
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code)
    if (event.code === 'KeyE') game.stage.keyup(event)
  })
  canvas.addEventListener('mousemove', (event) => {
    if (!active() || game.busy) return
    if (document.pointerLockElement === canvas) game.look(event.movementX, event.movementY)
    else if (fallback) game.edge(event.clientX, event.clientY)
  })
  canvas.addEventListener('pointerdown', (event) => {
    if (!active() || event.button !== 0) return
    if (game.busy) game.press()
    else game.stage.down()
  })
  canvas.addEventListener('click', (event) => {
    if (active() && !game.busy) game.stage.click(event)
  })
  canvas.addEventListener('contextmenu', (event) => event.preventDefault())
  $('fov').addEventListener('change', game.resize)
  $('quality').addEventListener('change', game.resize)
  return pause
}
