import { audio, mute, menuSound, machine, distant, tone } from './audio.js'
const $ = (id) => document.getElementById(id)
export function bindMenu(game) {
  const menu = $('menu'),
    settings = $('settings'),
    confirm = $('confirm')
  const actions = [...menu.querySelectorAll('button')]
  const tabs = [...settings.querySelectorAll('[data-panel]')]
  const controls = [...settings.querySelectorAll('input,select')]
  const defaults = controls.map((el) => el.value)
  const key = 'unanswered.hd.settings.62'
  function update() {
    document.documentElement.style.setProperty('--caption-size', $('captions').value+'px')
    game.speed = $('speed').value * 0.000175
    for (const output of settings.querySelectorAll('output')) {
      const field = $(output.htmlFor[0])
      field.style.setProperty(
        '--level',
        ((field.value - field.min) / (field.max - field.min)) * 100 + '%',
      )
      output.value = field.value + (field.id === 'speed' ? '' : field.id==='captions' ? ' px' : '%')
    }
  }
  // file:// storage can be disabled. Never block a shift on a saved preference.
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}')
    for (const el of controls)
      if (typeof saved[el.id] === 'string') {
        const old = el.value
        el.value = saved[el.id]
        if (!el.value || !el.validity.valid) el.value = old
      }
  } catch {}
  update()
  function apply() {
    update()
    audio()
    try {
      localStorage.setItem(
        key,
        JSON.stringify(Object.fromEntries(controls.map((el) => [el.id, el.value]))),
      )
    } catch {}
  }
  settings.addEventListener('input', apply)
  $('defaults').addEventListener('click', () => {
    controls.forEach((field, i) => (field.value = defaults[i]))
    apply()
    game.resize()
  })
  $('preview').addEventListener('click', () => {
    audio()
    machine('phone')
    tone(620, 0.12, 0.32)
    tone(470, 0.32, 0.5)
    distant(false)
  })
  settings.addEventListener('close', () => {
    if (document.body.classList.contains('paused')) mute()
  })
  function panel(id) {
    for (const tab of tabs) {
      const active = tab.dataset.panel === id
      $(tab.dataset.panel).hidden = !active
      tab.setAttribute('aria-pressed', active)
    }
  }
  function show(id) {
    audio()
    panel(id)
    settings.showModal()
    settings.querySelector('[aria-pressed=true]').focus()
  }
  for (const tab of tabs) tab.addEventListener('click', () => panel(tab.dataset.panel))
  $('configure').addEventListener('click', () => show('view'))
  $('controls').addEventListener('click', () => show('input'))
  $('done').addEventListener('click', () => settings.close())
  $('restart').addEventListener('click', () => {
    if (menu.classList.contains('complete')) location.reload()
    else confirm.showModal()
  })
  $('reset').addEventListener('click', () => location.reload())
  $('keep').addEventListener('click', () => confirm.close())
  for (const dialog of [settings, confirm]) dialog.addEventListener('close', () => menuSound('press'))
  const wave = menu.querySelector('.signal')
  const trace = document.createElementNS(wave.namespaceURI, 'path')
  const points = Array.from({ length: 80 }, (_, i) => {
    const a =
      1 +
      Math.abs(Math.sin(i * 1.72)) *
        (15 * Math.exp(-(((i - 27) / 9) ** 2)) + 9 * Math.exp(-(((i - 53) / 6) ** 2)))
    return 'M' + 2 * i + ' ' + (18 - a) + 'v' + 2 * a
  })
  trace.setAttribute('d', points.join(''))
  trace.setAttribute('stroke', 'currentColor')
  wave.append(trace)
  function select(button) {
    actions.forEach((b) => b.classList.toggle('active', b === button))
  }
  select($('start'))
  for (const button of actions) {
    button.addEventListener('focus', () => select(button))
    button.addEventListener('pointerenter', () => select(button))
  }
  for (const root of [menu, settings, confirm]) {
    root.addEventListener('pointerover', (e) => {
      const b = e.target.closest('button')
      if (b && !b.contains(e.relatedTarget)) menuSound()
    })
    root.addEventListener('click', (e) => {
      if (e.target.closest('button')) menuSound('press')
    })
  }
  // Only intercept shortcuts on the title screen. Sliders and selects keep native keys.
  window.addEventListener('keydown', (e) => {
    if (menu.hidden || settings.open || confirm.open || e.altKey || e.ctrlKey) return
    const list = actions.filter((b) => !b.hidden && !b.disabled)
    const active = list.find((b) => b.classList.contains('active'))
    if (e.key === 'Enter' && active) {
      e.preventDefault()
      if (!e.repeat) active.click()
    }
    if (!list.length || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const delta = e.key === 'ArrowUp' ? -1 : 1
    list[(list.indexOf(active) + delta + list.length) % list.length].focus()
    menuSound()
  })
  return () => select($('start'))
}
