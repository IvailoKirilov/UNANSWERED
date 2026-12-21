import { steps, site, names, shiftDate, zone } from './game.js'
const $ = (id) => document.getElementById(id)
// Планът е обърнат към прозореца. Положителният yaw завърта погледа наляво.
export function orientPlan({room, yaw, doors}) {
  for (const column of document.querySelectorAll('.planWall')) {
    const here = column.dataset.room === room
    column.classList.toggle('occupied', here)
    if (here) column.style.setProperty('--heading', -yaw + 'rad')
  }
  for (const door of doors)
    $(door.id).textContent = door.open ? 'Отворено' : 'Затворено'
}
export function sheet(title, text, s, page) {
  const id = site(s),
    overview = title === 'Задача'
  $('floorplan').hidden = !overview
  for (const spot of document.querySelectorAll('[data-spot]'))
    spot.classList.toggle('here', spot.dataset.spot.split(' ').includes(id))
  $('subject').textContent = overview ? steps[s.step][1] : title
  $('fileNumber').textContent = page
    ? 'СЕВЕР   /   04–' + page
    : shiftDate(s) + '   /   ' + s.energy + ' ед.'
  $('entry').textContent = overview
    ? zone(id) + ' • ' + names[id] + '\nПри теб • ' + s.bag.join(', ')
    : text
  $('entry').parentElement.scrollTop = 0
}
export function holdScreen(game) {
  document.body.classList.add('paused')
  $('menu').querySelector('h1').textContent = 'ПАУЗА'
  $('slug').textContent = 'Север 04   /   ' + shiftDate(game.state)
  $('intro').textContent = game.goal()
  $('serviceStatus').textContent = 'Изчакване'
  $('timecode').textContent = game.state.past ? 'VHS 0' + game.state.past : 'OP.04'
}
