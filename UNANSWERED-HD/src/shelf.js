import { solve, discover, steps } from './game.js'

// Тайникът в рафта S-4. Папка → задръж E върху пластината → клик върху рафта.
// Състоянието е в s. folder: папката е преместена, plate: пластината е натисната.

// В касета рафтът работи само в сцената, в която Виктор го отваря.
export const shelfReady = (s) => !s.past || s.step === 'plate'

export function press(s) {
  if (!s.past && !s.folder) return false
  s.plate = true
  return true
}

// Връща текст при неуспех и масив с реплики при находка, също като solve.
export function pull(s) {
  if (!s.plate) {
    s.shelfJam = 0.12
    return 'Рафтът поддава сантиметър и опира в нещо.'
  }
  s.shelfTime = 2.2
  if (s.step === 'plate' || s.step === 'drawing') return solve(s, 'maintenance', { press: true })
  if (s.drawing) return 'Зад рафта вече няма нищо.'
  // Който експериментира, намира тайника преди касетата да му го покаже.
  discover(s, 'drawing')
  return steps.drawing[4]
}

export function bindShelf(cabinet, game, machine) {
  const { state: s, say } = game
  const part = (event) => event.target.closest('[data-part]').dataset.part

  cabinet.addEventListener('keydown', (event) => {
    if (part(event) !== 'plate' || !shelfReady(s)) return
    event.preventDefault() // Без това E щеше да стане клик.
    if (!press(s)) return
    machine('verify')
    say('Пластината хлътва. Нещо зад рафта се освобождава.')
  })

  cabinet.addEventListener('keyup', (event) => {
    if (part(event) !== 'plate' || !s.plate) return
    s.plate = false
    machine('verify')
    say('Пластината отскача.')
  })

  cabinet.addEventListener('click', (event) => {
    const id = part(event)
    if (id === 'maintenance' || !shelfReady(s)) return // Изплува до стаята и отваря панела.
    event.stopPropagation()
    if (id === 'folder') {
      s.folder = true
      machine('paper')
      return say('Под папката има табелка „Сервиз“. Леко хлътва.')
    }
    if (id === 'plate') {
      machine('verify')
      return say('Пластината хлътва и веднага отскача.')
    }
    const old = s.step
    const before = s.past
    const result = pull(s)
    machine('drawer')
    if (typeof result === 'string') return say(result)
    game.sequence(result, before, old === 'plate' ? 'plate' : 'drawing')
  })
}
