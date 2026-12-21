import {
  site,
  zone,
  names,
  steps,
  formStatus,
  instructions,
  solve,
  discover, reopen, setSelector,
  play,
  eject,
  record06,
  tapes,
  connected,
  clock,
} from './game.js'
import { machine, tone, menuSound, staticFX, stillness } from './audio.js'
const $ = (id) => document.getElementById(id)
const btn = (id, title, attr = '') =>
  '<button type="button" data-do="' + id + '" ' + attr + '><span>' + title + '</span></button>'
const submit = (t) => '<button class="ok" type="submit"><span>' + t + '</span></button>'
const pick = (id, label, options) =>
  '<label>' +
  label +
  '<select name="' +
  id +
  '"><option value="">—</option>' +
  options.map((v) => '<option>' + v + '</option>').join('') +
  '</select></label>'
const slider = (id, label, value, max = 100) =>
  '<label>' +
  label +
  '<input type="range" min="0" max="' +
  max +
  '" value="' +
  value +
  '" name="' +
  id +
  '"></label>'
const sector = pick('sector', 'Сектор', ['02', '04', '06'])
const line = pick('line', 'Абонат', ['Павел', 'Гараж', 'Радев', 'Диспечер'])
const color = pick('color', 'Бариера', ['Бяла', 'Синя', 'Червена'])
const tasks = (name, title) =>
  '<fieldset><legend>' +
  title +
  '</legend>' +
  ['Приключи', 'Отложи']
    .map(
      (v) => '<label><input type="radio" name="' + name + '" value="' + v + '">' + v + '</label>',
    )
    .join('') +
  '</fieldset>'
const caseFile =
  '17.11.88   /   06   /   ПРЕДАВАНЕ ПРИ ЗАКРИВАНЕ\nАварийно оборудване • OP.04\nТехническо потвърждение   —'
const routes = `<svg class="routeChart" viewBox="0 0 480 185" role="img" aria-label="Горният път е прекъснат след моста. Долният покрай реката стига до синята бариера. От портала пеша са двайсет минути.">
  <path d="M0 173 Q120 120 230 160 T480 134" stroke="#407b81" stroke-width="14" fill="none"/>
  <g stroke-width="3" fill="none" stroke="#626757">
    <path data-road="Мост" d="M38 88L132 38H335L436 88"/>
    <path data-road="Портал" stroke-dasharray="5 6" d="M38 88H436"/>
    <path data-road="Река" d="M38 88L132 128L335 145L436 88"/>
  </g>
  <g fill="#e1d3af" stroke="#383b32" stroke-width="2">
    <circle cx="38" cy="88" r="20"/><circle cx="436" cy="88" r="20"/>
    <circle cx="132" cy="38" r="15"/><circle cx="335" cy="38" r="15"/>
    <circle cx="132" cy="128" r="15"/><circle cx="335" cy="145" r="15"/>
  </g>
  <g text-anchor="middle" fill="#262b24">
    <text x="38" y="93">01</text><text x="436" y="93">06</text>
    <text x="132" y="43">02</text><text x="335" y="43">03</text>
    <text x="132" y="133">04</text><text x="335" y="150">05</text>
    <text x="165" y="17">МОСТ</text><text x="269" y="19" fill="#932d24">СВЛАЧИЩЕ</text>
    <text x="238" y="78">ПОРТАЛ • 20 МИН ПЕША</text>
    <text x="202" y="119">РЕКА</text><text x="398" y="177">ДОЛЕН ВХОД</text>
  </g>
  <path d="M255 28l20 20m0-20l-20 20" stroke="#912820" stroke-width="6"/>
  <path d="M377 105l14 23" stroke="#134a97" stroke-width="7"/>
</svg>`
const cards = ['Отменена', 'Разговор с Радев', 'Подготовка']
// Only the two assembled sheets expose the two socket marks.
function drawing(joined) {
  return `<svg class="blueprint" viewBox="0 0 480 136" role="img"
    aria-label="${joined ? 'Събрана схема S-4. Кръг към две черти.' : 'Половина I на чертеж S-4. Дясната част липсва.'}">
    <path d="M8 8H472V128H8Z M8 39H472 M8 104H472" fill="none" stroke="currentColor"/>
    <text x="20" y="29">СЕВЕР   /   S-4   •   26.X.88</text>
    <path d="M240 40V104" stroke="currentColor" stroke-dasharray="4 4"/>
    <path d="M42 70H88M128 70H240M62 61V79" stroke="currentColor" stroke-width="3"/>
    <text x="20" y="121">I   /   КЛЮЧ</text>
    ${joined ? `<g class="secondSheet" fill="none" stroke="currentColor" stroke-width="3">
      <circle cx="108" cy="70" r="20"/><path d="M240 70H362M362 50V90M374 50V90M374 70H435M413 61V79"/>
      </g><text x="260" y="121">II   /   СЕРВИЗ</text>` : '<text x="292" y="76">II   /   ?</text>'}
  </svg>`
}
const fold = btn('plate', 'СЕРВИЗ • задръж E') + btn('pull', 'Издърпай долния рафт')
// Розетките и падащите списъци споделят едни и същи стойности.
const sockets = (side, marks) =>
  '<div>' + marks.map((mark, i) => btn(side + i, mark, 'class="jack"')).join('') + '</div>'
const patchBoard =
  '<div id="rack">' +
  sockets('from', ['△', '○', '□']) +
  '<svg viewBox="0 0 300 138" preserveAspectRatio="none"><path id="cable"/></svg>' +
  sockets('to', ['∿', '║', '◉']) +
  '</div>'
const moduleForm =
  patchBoard +
  pick('from', 'Сектор', ['△', '○', '□']) +
  pick('to', 'Изход', ['∿', '║', '◉']) +
  slider('level', 'Настройка', 2, 10) +
  '<div id="signal"></div>'
const jobs =
  tasks('one', 'Проба на радио') + tasks('two', 'Получени резервни части') + submit('Запиши')
const audioLabel = 'Камера 04 • Изпитания\nI  Микрофон на бюрото\nII  Вход преди регулатора'
function content(s, id) {
  switch (id) {
    case 'hello':
    case 'overtime':
    case 'memory':
    case 'boss':
    case 'friend':
      return (
        (id === 'friend' ? 'Павел   ◉   [мокър отпечатък]' : 'Началник на смяна • Радев') +
        line +
        submit('Свържи')
      )
    case 'roster':
      return (
        'ГРАФИК  /  ПОСТ OP.04\n26.10 — 14.11   Виктор\n15–16.11   Пренасочване\n17.11   Нов оператор' +
        pick('date', 'Подпис за', ['14.11', '16.11', '17.11']) +
        submit('Подпиши')
      )
    case 'test':
    case 'reply':
    case 'callback':
    case 'emergency':
      return (
        'Централа • 04     Сектори • 01 – 06     Задръж 0,6 с' +
        slider('channel', 'Канал', s.channel, 6) +
        '<output id="dial"></output>' +
        btn('talk', id === 'emergency' ? 'Задръж за приемане' : 'Задръж за предаване', 'id="talk"')
      )
    case 'spare':
      return (
        'Резервни блокове • Провери гърба.' +
        ['A', 'B']
          .map(
            (k, i) =>
              '<div class="block">' +
              btn(
                'flip' + k,
                '<i>БЛОК ' +
                  (i ? 'Б' : 'А') +
                  '</i><b>' +
                  (i ? '☊ Прием + микрофон' : '☊ Прием') +
                  '</b>',
                'class="part"',
              ) +
              btn('take' + k, 'Вземи') +
              '</div>',
          )
          .join('')
      )
    case 'install':
      return (
        'РЕМОНТ   /   временен • март, април, май\nДистанционно 40    Външна линия 25    Местно 15' +
        btn('fit', 'Постави блок Б') +
        submit('Проба')
      )
    case 'silence':
      return submit('Вдигни слушалката')
    case 'jobs':
      return 'Входящи разговори • 0' + jobs
    case 'partner':
      return (
        'Сектор 06    /    Павел' +
        btn('expand', '✎ Разгъни полето') +
        '<label hidden id="partner">С кого<input name="name" maxlength="24"></label>' +
        submit('Запиши')
      )
    case 'water':
      return (
        sector +
        pick('issue', 'При таблото', ['Дим', 'Вода', 'Прегряване']) +
        submit('Поискай проверка')
      )
    case 'folder':
      return (
        'Пропуск до служебния вход. Вътрешното отделение е запечатано.' + submit('Вземи папка 06')
      )
    case 'sign':
      return (
        caseFile +
        '\nЗаверката ще бъде от името на поста.' +
        btn('sign', 'Приключи') +
        btn('wait', 'Остави за следващата смяна')
      )
    case 'handle':
      return 'НЯМА ВРЪЗКА   /   S-4<details><summary>Бележка на ключа • обърни</summary>' +
        drawing(false) + '</details>' + submit('Натисни дръжката и разгъни бележката')
    case 'kit':
      return 'S-4   /   Упътване липсва' + submit('Вземи VHS 01 • Резервен комплект')
    case 'backlog':
      return (
        tasks('one', '02 • радиопроба') +
        tasks('two', 'Хартия • засядане') +
        '06   Аварийно оборудване  —' +
        submit('Обработи')
      )
    case 'jam':
      return (
        'ХАРТИЯ     → →     КАНАЛ\n' +
        btn('left', '↶') +
        '<output id="dial">0</output>' +
        btn('right', '↷') +
        submit('Подай')
      )
    case 'falseSign':
      return (
        'Незавършени проверки • 1\n06 • S-4 • Техник —<details><summary>Приложени молби</summary>05.10 • Засяда. 12.10 • Лостът се връща. 19.10 • Не е изпратен техник.</details>' +
        btn('wait', 'Отложи') +
        btn('sign', 'Приключи')
      )
    case 'plate':
      return 'Задръж пластината и издърпай рафта.' + fold
    case 'drawing':
      return btn('expand', 'Повдигни описа') + '<div hidden id="partner">' + fold + '</div>'
    case 'august':
    case 'reconnect':
    case 'other':
    case 'finalLink':
      return (
        (id === 'august'
          ? 'Чертеж   ○ = 06    Външна = [закрито с тиксо] • Елена спомена две черти.'
          : id === 'finalLink'
            ? 'През отворите • ○ ─── ║'
            : btn('wipe', 'Избърши скалата')) +
        moduleForm +
        submit('Проба на линията')
      )
    case 'pending':
      return '06 • Вода до таблото • Чака потвърждение' + submit('Отвори искането')
    case 'order':
      return 'Закриване • 1/2   Иззети инструменти' + submit('Втори лист')
    case 'tomorrow':
      return submit('⏏ Извади касетата')
    case 'roll':
      return btn('drawer', 'Долно чекмедже')
    case 'returned':
      return btn('good', 'Годни') + btn('bad', 'Върнати')
    case 'loop':
      return 'Книга с билет между страниците. Часът е 04:16.' + submit('Посегни към книгата')
    case 'internal':
    case 'review':
      return (
        (id === 'review' ? 'Павел и Иво • Долен вход • Синя бариера' : 'ВЪТРЕШЕН ДИСПЕЧЕР') +
        sector +
        pick('issue', 'Сигнал', ['Вода', 'Дим', 'Медицинска помощ']) +
        pick('people', 'Пострадали / блокирани', ['0', '1', '2']) +
        submit(id === 'internal' ? 'Предай' : 'Преглед на заявката')
      )
    case 'manual':
      return (
        pick('page', 'Лист 06', ['S-2', 'S-4']) +
        '<div id="sheet06"></div>' +
        pick('mode', 'Режим', ['Автомат', 'Сервиз']) +
        pick('notch', 'Наляво − / Надясно +', Array.from({ length: 17 }, (_, i) => i - 8).filter(Boolean)) +
        submit('Прочети по радиото')
      )
    case 'cancel':
      return '■ 23:55   06-117   Подготвена локално\n[Виктор посяга към бутона.]' + submit('Отмени')
    case 'mute':
      return '● Входящ сигнал    ■ 23:55' + slider('volume', 'Звук', 80) + submit('Остави копчето')
    case 'report':
      return (
        'ОРИГИНАЛ   /   Зачеркни разликите' +
        [
          'Елена • обаждане',
          '23:47 първи сигнал',
          '23:54 външна заявка',
          '00:20 автоматична тревога',
          '00:25 потегляне',
        ]
          .map(
            (v, i) =>
              '<label class="redact"><input type="checkbox" name="strike" value="' +
              i +
              '"><span>' +
              v +
              '</span></label>',
          )
          .join('') +
        'СЛУЖЕБЕН   /   00:20 автоматична тревога  •  00:25 потегляне' +
        submit('Подпиши поправките')
      )
    case 'timeline':
      return (
        record06 +
        '\nЛиния • 23:54 включена / 23:55 изключена\nПри отмяна лампата гасне. Предадени 0.<div class="cards">' +
        cards.map((v, i) => btn('card' + i, v, 'draggable="true"')).join('') +
        '</div><div class="cards">' +
        cards.map((v, i) => btn('slot' + i, '0' + (i + 1), 'class="slot"')).join('') +
        '</div>Влачи или избери карта и място.' +
        pick('proof', 'Потвърждение', ['Включване', 'Изключване', 'Предадени']) +
        submit('Свери')
      )
    case 'buffer':
      return (
        'БУФЕР • Последна отменена заявка<label>Случай<input name="code" placeholder="XX-XXX"></label><label>Час<input name="time" placeholder="ЧЧ:ММ"></label>' +
        submit('Отвори') +
        '<details><summary>Контролна ролка</summary>' +
        record06 +
        '\nЛиния • 23:54 включена / 23:55 изключена</details>'
      )
    case 'audio':
      return (
        audioLabel +
        pick('time', 'Превърти до', ['23:47', '23:55', '23:58']) +
        pick('track', 'Писта', ['I', 'II']) +
        submit('▶ Пусни')
      )
    case 'gain':
      return 'II   /   Входяща линия' + slider('volume', 'Ниво', 4) +
        '<div id="levelMeter" role="status"></div>' + submit('Прослушай')
    case 'cover':
      return btn('key', 'Постави ключа')
    case 'locate':
      return (
        line +
        pick('where', 'Място', ['Горен вход', 'Долен вход', 'Контролно']) +
        color +
        submit('Предай')
      )
    case 'route':
    case 'confirm':
      return (
        routes + pick('path', 'Подход', ['Мост', 'Река', 'Портал']) + color + submit('Потвърди')
      )
    case 'decision':
      return (
        '06   Медицинска помощ • Долен вход • Синя бариера • 1 пострадал\n17.11   ' +
        formStatus(s) +
        '\nНеразрешена промяна. Получателят ще запази копие.\nИзпращане 25 • Остават 15 за местния механизъм. Дистанционно отключване 40.' +
        btn('send', 'Изпрати') +
        btn('cancel', 'Отмени')
      )
    case 'remote':
      return (
        'Дистанционно освобождаване • 40 от 40.\nСлед операцията външната линия ще е недостъпна.' +
        btn('remote', 'Потвърди дистанционно') +
        btn('back', 'Отказ')
      )
    case 'local':
      return (
        'S-4   /   Местно освобождаване • 15' +
        pick('mode', 'Ключ', ['Автомат', 'Сервиз']) +
        btn('left', '◀') +
        '<output id="dial">0</output>' +
        btn('right', '▶') +
        '<div id="lamp"></div>' +
        submit('Потвърди')
      )
    case 'leave':
      return 'Езикът е прибран. Можеш да вземеш копията от принтера.' + submit('Бутни вратата')
    default:
      return ''
  }
}

export function equipment(game) {
  const s = game.state,
    panel = $('device'),
    f = $('commands'),
    out = $('response')
  let place,
    held = false,
    wait,
    tx,
    progress = {},
    selected,
    slots
  // При submit събираме временния избор и стойностите на полетата.
  const data = () => ({ ...progress, ...Object.fromEntries(new FormData(f)) })
  function resetPanel() {
    s.readingFiles = false
    if (place === 'door') setSelector(s,'',0)
    if (place === 'printer') s.drawer = false
    clearTimeout(wait)
    clearTimeout(tx)
    held = false
    panel.classList.remove('pressed')
  }
  function close() {
    resetPanel()
    panel.close()
    game.resume()
  }
  function commit(d) {
    const before = s.past,
      old = s.step
    const result = solve(s, place, d)
    if (typeof result === 'string') {
      out.textContent = result
      if (old === 'local') {
        progress.notch = 0
        update()
      }
      staticFX()
      tone(135+result.length*2,.13)
      out.scrollIntoView({block:'nearest'})
      return
    }
    machine(
      place === 'phone'
        ? 'phone'
        : place === 'printer'
          ? 'drawer'
          : place === 'door'
            ? 'door'
            : 'submit',
    )
    close()
    game.sequence(result, before, old)
  }
  function open(p,modelId) {
    place = p
    s.readingFiles = p === 'records'
    game.inspect(p,modelId)
    panel.classList.remove('wiped')
    progress = { notch: 0, roll: 0 }
    selected = null
    slots = [null, null, null]
    out.textContent = ''
    $('deviceTitle').textContent = names[p] || p
    $('serial').textContent = zone(p) + '  /  ' + clock(s) + '   •   ' + s.energy + ' ед.'
    panel.dataset.place = p
    panel.classList.remove('wiped')
    const active = p === site(s)
    let body = active
      ? content(s, s.step)
      : {
          door: 'Заключено • S-4. При заяждане виж чертежа.',
          terminal:
            site(s) === 'phone'
              ? 'Звъни телефонът. Вдигни слушалката отляво на екрана.'
              : 'Терминалът е в готовност.',
          phone: 'Слушалката е на поста. Няма активен разговор.',
          paper: 'OP.04 • График  /  до 14.11 Виктор, 15–16.11 централа, 17.11 нова смяна.',
          bed: 'Билет за последния автобус. Страницата е прегъната.',
          module: 'Местно 15   /   Дистанционно 40   /   Външна помощ 25',
          printer:
            s.unlatched && !s.past
              ? btn('drawer', 'Долно чекмедже')
              : 'Чекмедже • отключва се след проба на резервния модул.',
          radio:
            '04 Централа   /   06 Служебен вход' +
            slider('channel', 'Канал', s.channel, 6) +
            '<output id="dial"></output>',
          records: '06   /   Протоколи и заповеди. Сервизните папки са отсреща.',
          maintenance: 'S-4   /   Три отложени ремонта. Протоколите за шести са отсреща.',
          clock: clock(s),
          map: routes,
          coat: 'В джоба има три скъсани билета.',
          camera: audioLabel,
          locker: s.past ? 'Шкафът е заключен по време на записа.' : btn('lid', s.cabinet ? 'Затвори' : 'Отвори'),
        }[p] || 'В готовност.'
    if (p === 'terminal' && s.step === 'remote')
      body = btn('return', 'Отвори отново външната заявка')
    if (p === 'printer' && s.step === 'leave')
      body =
        (s.ending === 'Answered'
          ? 'Външна помощ • прието. 18.11 • Предадено на външна служба.'
          : 'Павел и Иво • Външна заявка не е изпратена. 18.11 • Всички случаи приключени.') +
        (s.copies ? '' : btn('copy', 'Вземи лентата и личното копие'))
    if (p === 'tv' && !s.past && !['audio', 'gain', 'tomorrow'].includes(s.step)) {
      body =
        audioLabel +
        '<br>' +
        [1, 2, 3]
          .filter((n) => s.bag.includes('VHS 0' + n))
          .map((n) => btn('load' + n, '▣ 0' + n + ' • ' + tapes[n]))
          .join('')
      if (s.inserted)
        body += '\nЗаредена 0' + s.inserted + btn('play', '⏻ ТВ  /  ▶ ПУСНИ') + btn('eject', '⏏')
    }
    if (s.past && p === 'tv') body = btn('stop', '■ Спри реконструкцията')
    f.classList.remove('loaded')
    f.innerHTML = body
    if ($('talk')) bindTx()
    game.release()
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
    update()
    if (active && ['cancel', 'mute'].includes(s.step))
      wait = setTimeout(() => {
        if (panel.open) commit({ volume: 0 })
      }, 12500)
  }
  // Ранното отпускане отменя предаването, без да променя състоянието.
  function bindTx() {
    const b = $('talk')
    b.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary || tx) return
      b.setPointerCapture(e.pointerId)
      b.classList.add('sending')
      machine('send')
      tx = setTimeout(() => {
        tx = null
        if (panel.open) commit({ held: true })
      }, 600)
    })
    function release() {
      if (tx && panel.open) {
        out.textContent = 'Твърде кратко. Задръж бутона за 0,6 секунди.'
        staticFX()
      }
      clearTimeout(tx)
      tx = null
      b.classList.remove('sending')
    }
    b.addEventListener('pointerup', release)
    b.addEventListener('pointercancel', release)
  }
  function showSlots() {
    f.querySelectorAll('.slot').forEach(
      (el, i) => (el.textContent = cards[slots[i]] || '0' + (i + 1)),
    )
  }
  function assign(i) {
    if (selected === null) {
      staticFX()
      out.textContent = 'Избери картонче от горния ред.'
      return
    }
    // Swapping occupied positions preserves all three pieces of evidence.
    const old = slots.indexOf(selected)
    if (old !== -1) slots[old] = slots[i]
    slots[i] = selected
    selected = null
    showSlots()
    out.textContent = 'Подредени записи • ' + slots.filter(v=>v!==null).length + ' / 3'
    for (const card of f.querySelectorAll('[draggable]')) card.removeAttribute('aria-pressed')
    menuSound('page')
  }
  function update() {
    const d = data()
    if ($('levelMeter')) {
      const bars = Math.round(d.volume / 10)
      $('levelMeter').textContent = '▮'.repeat(bars) + '·'.repeat(10-bars) + '   ' + d.volume + '%'
    }
    for (const road of f.querySelectorAll('[data-road]'))
      road.classList.toggle('chosen', road.dataset.road === d.path)
    if (d.channel != null) {
      s.channel = +d.channel
      $('dial').textContent = 'Канал 0' + d.channel
    }
    if ($('signal')) {
      const left = f.elements.namedItem('from').selectedIndex - 1
      const right = f.elements.namedItem('to').selectedIndex - 1
      for (const jack of f.querySelectorAll('.jack'))
        jack.classList.toggle(
          'plugged',
          jack.dataset.do === 'from' + left || jack.dataset.do === 'to' + right,
        )
      $('cable').setAttribute(
        'd',
        left < 0 || right < 0
          ? ''
          : 'M 0 ' + (23 + 46 * left) + ' Q 150 178 300 ' + (23 + 46 * right),
      )
      s.patch = [-1, -1, -1]
      if (left >= 0) s.patch[[1, 0, 2][left]] = [1, 0, 2][right] ?? -1
      s.checked = connected(d)
      s.aligned = s.checked
      s.phase = +d.level
      if (s.step === 'finalLink') {
        f.querySelector('[data-do=green]')?.remove()
        out.textContent = ''
      }
      const count = d.from === '○' && d.to === '║' ? Math.max(1, 4 - Math.abs(7 - d.level)) : 0
      $('signal').textContent =
        d.level +
        '   ' +
        '▮ '.repeat(count) +
        '· '.repeat(4 - count) +
        (count === 4 ? '   ● ● ● Готово' : count ? '   ● ● ○ Настройка' : '   ○ ○ ○')
    }
    if ($('lamp')) {
      setSelector(s,d.mode,d.notch)
      $('dial').textContent = d.notch
      $('dial').style.setProperty('--angle', d.notch * 19 + 'deg')
      $('lamp').textContent =
        s.ready ? '🟢 Готово' : '🔴 Заключено'
    }
    if ($('sheet06'))
      $('sheet06').textContent =
        d.page === 'S-4' ? instructions : d.page ? 'Товарна • дръпни втория лост.' : ''
  }
  f.addEventListener('input', () => {
    update()
    machine('tune')
  })
  f.addEventListener('change', (e) => {
    update()
    if (e.target.name === 'level' || e.target.name === 'to' || e.target.name === 'from') {
      const d = data()
      if (d.from === '○' && d.to === '║')
        [330, 392, 494, 440]
          .slice(0, Math.max(1, 4 - Math.abs(7 - d.level)))
          .forEach((n, i) => tone(n, 0.19, i * 0.24))
      else staticFX()
    }
    if (e.target.value === 'Отложи') stillness()
  })
  function turn(n) {
    if (!n) return
    if (s.step === 'local') {
      progress.notch = Math.min(8, Math.max(-8, progress.notch + n))
      update()
    } else if ($('dial')) $('dial').textContent = progress.roll += n
    machine('minute')
  }
  f.addEventListener(
    'wheel',
    (e) => {
      if (!$('lamp') || e.target.closest('select')) return
      e.preventDefault()
      turn(Math.sign(e.deltaY))
    },
    { passive: false },
  )
  // Път на събитието: dialog → form → button → span → form.
  panel.addEventListener(
    'click',
    (event) => {
      if (!event.target.closest('button')) return
      console.debug('1 capture', event.target, event.currentTarget)
      if (game.busy) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
    true,
  )
  f.addEventListener('click', (event) => {
    const b = event.target.closest('button')
    if (!b) return
    console.debug('2 bubble', event.target, event.currentTarget)
    const k = b.dataset.do
    if (!k || k === 'talk') return
    event.stopPropagation()
    machine('verify')
    const n = +k.at(-1)
    if (b.classList.contains('jack')) {
      const field = f.elements.namedItem(k.slice(0, -1))
      field.selectedIndex = n + 1
      field.dispatchEvent(new Event('change', { bubbles: true }))
      return
    }
    if (k.startsWith('card')) {
      selected = n
      for (const card of f.querySelectorAll('[draggable]')) card.setAttribute('aria-pressed',card===b)
      out.textContent = cards[n] + ' → избери място'
      return
    }
    if (k.startsWith('slot')) return assign(n)
    if (k.startsWith('flip')) {
      b.classList.toggle('flipped')
      return
    }
    if (k.startsWith('take')) {
      if (!b.previousElementSibling.classList.contains('flipped')) {
        staticFX()
        out.textContent = 'Обърни блока.'
        return
      }
      return commit({ block: k.at(-1) })
    }
    if (k.startsWith('load')) {
      s.inserted = n
      machine('vhs1')
      open('tv')
      f.classList.remove('loaded')
      void f.offsetWidth
      f.classList.add('loaded')
      return
    }
    switch (k) {
      case 'play':
        if (s.done.includes(s.inserted)) {
          play(s, s.inserted)
          close()
          game.sequence(['Повторно гледане • ' + tapes[s.past]], 0)
          return
        }
        return commit({})
      case 'stop': {
        const before = s.past
        eject(s)
        close()
        game.sequence([], before)
        break
      }
      case 'eject':
        s.inserted = 0
        open('tv')
        break
      case 'expand':
        $('partner').hidden = false
        b.hidden = true
        break
      case 'wipe':
        b.textContent = 'Графит • VII'
        panel.classList.add('wiped')
        break
      case 'fit':
        progress.fitted = true
        b.textContent = 'Блок Б • поставен'
        break
      case 'pull':
        if (held) {
          s.shelfTime = 0.85
          machine('drawer')
        }
        return commit({ press: held })
      case 'plate':
        out.textContent = 'Задръж клавиша E и щракни върху рафта.'
        break
      case 'left':
      case 'right':
        turn(k === 'left' ? -1 : 1)
        break
      case 'sign':
      case 'wait':
        return commit({ which: k })
      case 'drawer':
        s.drawer = true
        machine('drawer')
        f.innerHTML =
          (s.key ? 'Ключът е прибран.' : btn('get', 'Вземи ключ S-4')) +
          (s.rollFound
            ? record06 + (s.step === 'roll' ? submit('Прегледай разписката') : '')
            : btn('roll', 'Премести ролката →'))
        break
      case 'get':
        discover(s,'key')
        b.textContent = '✓ Ключ S-4'
        b.disabled = true
        break
      case 'roll':
        out.textContent = record06
        discover(s,'roll')
        if (place === site(s) && s.step === 'roll')
          f.insertAdjacentHTML('beforeend', submit('Прегледай разписката'))
        b.disabled = true
        break
      case 'bad':
        f.innerHTML = 'Върнати части • плик с марка' + submit('Вземи личната касета')
        break
      case 'good':
        staticFX()
        out.textContent = 'Само приемници.'
        break
      case 'key':
        f.innerHTML = 'S-4 • Сервизен ключ поставен' + drawing(false) + btn('overlay', 'Наложи двете половини')
        break
      case 'overlay':
        progress.overlay = true
        f.innerHTML = drawing(true) + submit('Отвори капака')
        break
      case 'return':
        reopen(s)
        open('terminal')
        break
      case 'back':
        close()
        break
      case 'remote':
      case 'send':
      case 'cancel':
        return commit({ choice: k })
      case 'lid':
        s.cabinet = !s.cabinet
        close()
        break
      case 'copy':
        discover(s,'copy')
        close()
        break
      case 'green':
        return commit({ ...data(), light: 'III' })
    }
  })
  // Влаченето и двата клика използват една и съща функция assign.
  f.addEventListener('dragstart', (e) => {
    const card = e.target.closest('[draggable]')
    if (card) {
      selected = +card.dataset.do.at(-1)
      e.dataTransfer.setData('text/plain', cards[selected])
    }
  })
  f.addEventListener('dragover', (e) => {
    if (e.target.closest('.slot')) e.preventDefault()
  })
  f.addEventListener('drop', (e) => {
    const slot = e.target.closest('.slot')
    if (slot) {
      e.preventDefault()
      assign(+slot.dataset.do.at(-1))
    }
  })
  // preventDefault запазва сцената. Само commit може да потвърди решението.
  f.addEventListener('submit', (e) => {
    e.preventDefault()
    const d = data()
    d.cross = new FormData(f).getAll('strike').join('')
    d.cards = slots.join('')
    if (d.proof === 'Изключване') d.proof = 'off'
    if (s.step === 'finalLink' && connected(d)) {
      out.innerHTML = 'Ⅰ ○    Ⅱ ○   ' + btn('green', 'III ● Сигнал')
      f.querySelector('[data-do=green]')?.remove()
      const channel = out.querySelector('button')
      f.append(channel)
      channel.focus()
      tone(440,.23)
      return
    }
    commit(d)
  })
  window.addEventListener('keydown', (e) => {
    if (
      !panel.open ||
      e.target.matches?.('input:not([type=range]):not([type=radio]):not([type=checkbox])')
    )
      return
    if (e.code === 'KeyE' && !e.repeat) {
      held = true
      panel.classList.add('pressed')
    }
    if (e.code === 'KeyQ') close()
  })
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyE') {
      held = false
      panel.classList.remove('pressed')
    }
  })
  panel.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  $('back').addEventListener('click', close)
  return {
    open,
    abort() {
      resetPanel()
      panel.close()
    },
  }
}
