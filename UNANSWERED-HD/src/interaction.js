import { names } from './game.js'

export const entrances = { recordsDoor: 'Архив', serviceDoor: 'Сервизно' }
const alt = {
  editor: 'camera',
  archive: 'camera',
  patch: 'module',
  scope: 'module',
  directory: 'radio',
  fuse: 'locker',
}

export function identify(object) {
  // A handset belongs to a terminal and a pull to a drawer. Prefer the
  // closest actionable ancestor, ignoring internal mesh names.
  for (let p = object; p; p = p.parent) {
    const id = p.userData.panel || p.userData.id
    if (entrances[id] || names[id]) return id
    if (alt[id]) return alt[id]
  }
}

export function interact(id, game, machine, modelId) {
  const { state, say, device } = game
  if (id === 'drawer') {
    if (state.past) {
      machine('verify')
      return say('Чекмеджето е заключено.')
    }
    state.bureau = !state.bureau
    machine('drawer')
    return
  }
  if (id === 'bed' && state.step === 'friend') return game.sequence([150], state.past)
  machine(id === 'paper' ? 'paper' : 'focus')
  device.open(id, modelId)
}
