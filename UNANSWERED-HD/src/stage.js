import { interact, entrances } from './interaction.js'

// 3D обектите нямат DOM елементи. #stage в index.html ги повтаря като вложено дърво.
// Тук събитието от canvas се препраща към елемента на погледнатия обект.
// Оттам нататък прихващане, изплуване и делегиране работят както в обикновена страница.
export function bindStage(game, { aim, gate, machine }) {
  const root = document.getElementById('stage')
  const { state: s, say } = game
  let pressed, holding

  const element = (id) => id && root.querySelector('[data-part="' + id + '"]')
  function forward(event, to) {
    const copy = new event.constructor(event.type, event)
    if (!to.dispatchEvent(copy)) event.preventDefault()
  }

  // 1. Прихващане. Стига до стаята преди обекта, затова може да спре действието.
  root.addEventListener(
    'click',
    (event) => {
      if (!s.plate || event.target.closest('[data-part="maintenance"]')) return
      event.stopPropagation()
      say('Едната ти ръка държи пластината.')
    },
    true,
  )

  // 2. Делегиране. Един обработчик за всички уреди и врати.
  root.addEventListener('click', (event) => {
    const part = event.target.closest('[data-part]').dataset.part
    if (entrances[part]) gate(part)
    else interact(part, game, machine, game.aimedModel())
  })

  // E върху обикновен уред е същото като клик. Пластината отказва това с preventDefault.
  root.addEventListener('keydown', (event) => {
    if (!event.defaultPrevented) event.target.click()
    // Копието не бива да стигне до window и да бъде препратено отново.
    event.stopPropagation()
  })
  root.addEventListener('keyup', (event) => event.stopPropagation())

  return {
    // Кликът важи само ако бутонът е натиснат и пуснат върху един и същ обект.
    down() {
      pressed = element(aim())
    },
    click(event) {
      const to = element(aim())
      if (to && to === pressed) forward(event, to)
      pressed = null
    },
    keydown(event) {
      holding = element(aim())
      if (holding) forward(event, holding)
    },
    // Пускането отива при обекта, който е бил натиснат, дори погледът да се е преместил.
    keyup(event) {
      if (holding) forward(event, holding)
      holding = null
    },
    use() {
      element(aim())?.click()
    },
  }
}

// ?debug=1 показва на екрана през кои елементи минава всяко събитие.
export function traceStage(root) {
  const out = document.createElement('output')
  out.id = 'trace'
  document.body.append(out)
  const name = (el) => el.dataset.part || el.dataset.room || 'stage'
  for (const el of [root, ...root.querySelectorAll('*')])
    for (const type of ['click', 'keydown', 'keyup'])
      for (const capture of [true, false])
        el.addEventListener(
          type,
          (event) => {
            if (capture && el === root)
              out.textContent = 'target = ' + name(event.target)
            out.textContent += '\n' + (capture ? '↓ capture  ' : '↑ bubble   ') + type.padEnd(9) + name(el)
          },
          capture,
        )
}
