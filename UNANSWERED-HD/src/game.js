import { linesBG } from './lines.js'
// Геометрията на таблата ползва тези масиви и в режим на готовност.
export const lines = ['OP', 'TV', 'TEL', 'S-4', 'RX'],
  amps = [3, 5, 4, 2, 6]
export const sources = ['06', 'OP', 'S-4'],
  outputs = ['EXT', 'TEL', 'REC']
export const towers = ['01', '02', '03', '04', '05', '06'],
  timeLabels = towers
export const edges = [
  [0, 1],
  [1, 2],
  [2, 5],
  [0, 3],
  [3, 4],
  [4, 5],
  [1, 4],
  [2, 4],
]
export const lampMode = () => false,
  evidenceMode = () => false,
  litSite = (s, i) => (i === 5 && s.signal) || s.path.includes(i)
export const targetWave = () => [5, 5],
  radioDisplay = (s) => 'КАНАЛ ' + String(s.channel).padStart(2, '0')
export const display = (s) => 'OP.04 |' + clock(s) + ' |' + s.energy + ' / 100'
export const ringing = (s) => site(s) === 'phone'
export const tape = (s) => s.inserted
export const turns = 4
export const names = {
  phone: 'Телефон',
  terminal: 'Терминал',
  drawer: 'Чекмеджето на Виктор',
  paper: 'Дневник под лампата',
  radio: 'Радиостанция',
  printer: 'Принтер',
  door: 'Изход · S-4',
  records: '06 • Протоколи',
  maintenance: 'S-4 • Сервизен рафт',
  tv: 'Телевизор и VHS',
  parts: 'Шкаф с блокове',
  module: 'Резервен модул',
  map: 'Маршрутна карта',
  bed: 'Походно легло',
  clock: 'Часовник',
  locker: 'Шкаф',
  coat: 'Палто',
  camera: 'Служебна камера',
}
export const dates = ['17.11.88', '26.10.88', '22.08.88', '14.11.88', '10.11.88', '11.11.88']
export const tapes = ['', 'Резервен комплект', 'Пробата', 'След това']
export const zone = (id) =>
  ['tv', 'records', 'maintenance', 'clock'].includes(id)
    ? 'Архив'
    : ['module', 'parts', 'map'].includes(id)
      ? 'Сервизно'
      : 'Операторска'
const range = (a, b) =>
  Object.keys(linesBG)
    .map(Number)
    .filter((n) => n >= a && n <= b)
export const intro = [8, 9, 10, 12, '[Вратата се връща сама. Две щраквания. Телефонът звъни.]']
// Обект, задача, първа насока, по-точна помощ, звук след успешно действие.
export const steps = {
  hello: [
    'phone',
    'Приеми смяната',
    'Чуваш звънене вляво от прозореца.',
    'Вдигни черната слушалка отляво на зеления терминал.',
    [18],
  ],
  roster: [
    'paper',
    'Разпиши се в графика',
    'Постът има номер. Хората се сменят.',
    'Провери листа под лампата. Избери 17 ноември.',
    [20],
  ],
  test: [
    'radio',
    'Пробвай предавателя',
    'Намери канала на централата.',
    'Настрой 04. Задръж червения бутон за 0,6 секунди.',
    ['[Гласът на Радев се чува ясно. Стрелката на предавателя пада.]', 22],
  ],
  spare: [
    'parts',
    'Възстанови двупосочната връзка',
    'Трябва и да те чуват.',
    'Обърни блоковете. Сравни двата знака на гърба с гнездото за приемане и предаване.',
  ],
  install: [
    'module',
    'Пробвай резервния блок',
    'Гнездото е в съседство.',
    'Постави блока в таблото и направи проба.',
    [24, '[Телефонът звъни. Някой говори преди да вдигнеш.]', 27],
  ],
  silence: [
    'phone',
    'Провери обаждането',
    'Слушалката е на поста.',
    'Вдигни телефона.',
    ['[Тишина. Принтерът изхвърля лист.]'],
  ],
  jobs: [
    'printer',
    'Отчети пробата и доставката',
    'Разпечатката няма входящ разговор.',
    'Обработи и двата реда на принтера.',
    [31],
  ],
  partner: [
    'paper',
    'Запиши хората в сектор 06',
    'Виктор е разширил таблицата.',
    'Разгъни полето „С кого“ и впиши Иво.',
  ],
  reply: [
    'radio',
    'Потвърди имената',
    'Павел работи в шести.',
    'Настрой 06 и задръж предаване.',
    [33, '[Стържене на сандък.]', 35, 37],
  ],
  water: ['terminal', 'Заведи искането на Павел', 'Какво е мокро?', 'Вода до таблото в сектор 06.'],
  folder: [
    'records',
    'Вземи папка 06',
    'Отляво в архива потърси 06 на стената откъм прозореца.',
    'Отвори описа на архивния шкаф.',
    ['[Принтерът отпечатва още един ред.]'],
  ],
  sign: [
    'printer',
    'Прегледай предаването на сектор 06',
    'Липсва техническо потвърждение.',
    'Приключи от името на поста или остави без подпис. И двете решения са възможни.',
  ],
  handle: [
    'door',
    'Провери изхода',
    'Виж листчето на ключа.',
    'Пробвай дръжката зад стола.',
    [
      47,
      '[Реле. Езикът не помръдва.]',
      49,
      'Гараж • Свлачище над моста. Пътят към станцията е затворен.',
      51,
    ],
  ],
  kit: [
    'maintenance',
    'Намери упътване за S-4',
    'Виж раздела за резервни части.',
    'На рафта S-4 срещу протоколите вземи „Резервен комплект“.',
  ],
  play1: [
    'tv',
    'Провери резервния комплект',
    'Няма хартиено упътване.',
    'Постави касета 01 във видеото и включи телевизора.',
    ['[26 октомври. Три линии звънят едновременно.]'],
  ],
  overtime: ['phone', 'Вдигни слушалката', 'Дежуриш като Виктор.', 'Избери Радев.', range(56, 64)],
  backlog: [
    'terminal',
    'Обработи чакащите задачи',
    'Не можеш да приключиш проверката още.',
    'Обработи сектор 02 и хартията. Отлагането също е избор.',
    range(68, 81),
  ],
  jam: [
    'printer',
    'Върни хартията в канала',
    'Виж посоката на стрелката.',
    'Завърти ролката надясно два пъти.',
    [83, 84, 85, 'Последният автобус е заминал. Билетът остава в книгата.'],
  ],
  falseSign: [
    'terminal',
    'Изпрати месечната справка',
    'Провери кой е подписал на място.',
    'Отвори 06 и приключи от името на OP.04. Записът не може да се промени.',
    ['26.10 • Заверил OP.04. Трите телефона замлъкват.'],
  ],
  plate: [
    'maintenance',
    'Прибери папката',
    'Под надписа има подвижна пластина.',
    'В архива при S-4 задръж E върху табелката „Сервиз“. Без да пускаш, щракни върху долния рафт.',
    [
      'Взет за проба. Върни при ролките след проверката.',
      '[Под картона има половин чертеж. Край на записа.]',
    ],
  ],
  drawing: [
    'maintenance',
    'Намери другата половина',
    'Повтори движението на Виктор.',
    'Премести папката. Задръж E върху табелката и щракни върху долния рафт.',
    [
      'Картонче • При ролките в долното чекмедже на принтера.',
      'За третата лампа пусни августовската проба. Е.',
    ],
  ],
  play2: [
    'tv',
    'Виж августовската проба',
    'В папката имаш втора касета.',
    'Пусни запис 02.',
    ['[22 август. Четвъртата нота изчезва.]', ...range(99, 106), 109],
  ],
  august: [
    'module',
    'Довърши мелодията на Елена',
    'Знакът на сектора е кръг. Какво каза Елена?',
    'Свържи ○ и ║. Потърси четири чертички с плъзгача, после пробвай.',
    [...range(111, 120), '[Виктор отбелязва делението с молив. Чува се още една нота.]'],
  ],
  reconnect: [
    'module',
    'Възстанови Е + В',
    'Под праха има графитена черта.',
    'Избърши скалата. Повтори августовската връзка на деление 7.',
    ['[Щракване откъм принтера. Радиото е изключено.]', 125, '[Същият сандък. Същата пауза.]'],
  ],
  callback: [
    'radio',
    'Провери кой повтори думите',
    'Опитай да отговориш.',
    'Повикай сектор 06.',
    [126],
  ],
  pending: [
    'terminal',
    'Отвори чакащото искане',
    'Виж водата при таблото.',
    'Провери списъка на терминала.',
    ['10.11 • Повикване от Елена', 129, '10.11 • Повреда в оборудването. Случаят е приключен.'],
  ],
  order: [
    'records',
    'Провери заповедта за закриване',
    'Има втори лист.',
    'Прелисти заповедта под описа на сектор 06.',
    ['Личните вещи на загиналата Елена да се предадат на семейството.'],
  ],
  boss: [
    'phone',
    'Попитай Радев за Елена',
    'Някой вече е чувал тези гласове.',
    'Избери Радев на телефона.',
    [134, 136, 137],
  ],
  tomorrow: [
    'tv',
    'Извади касетата',
    'Радев иска да спреш записа.',
    'Натисни изваждане на VHS.',
    [
      '[Касетата е в ръката ти. На екрана едва сега я вадиш.]',
      '18 ноември • Утре. OP.04 • Всички случаи приключени.',
    ],
  ],
  roll: [
    'printer',
    'Потърси ключа и контролното копие',
    'Провери под лостчето.',
    'Изтегли чекмеджето, вземи ключа и премести ролката надясно.',
    [
      'Радев получи оригиналите. Дадох му всичко, което поиска. Моето копие е при блоковете, които връщаме.',
    ],
  ],
  returned: [
    'parts',
    'Открий личното копие',
    'Къде отиват негодните части?',
    'В сервизното провери върнатите блокове.',
    ['До комисията по аварията. Пликът има марка. Още е отворен.'],
  ],
  play3: [
    'tv',
    'Виж касетата с три дати',
    'Провери личния запис.',
    'Постави касета 03.',
    ['14.11 • 04:16. Шест копия. „Не е получено повикване“ става „Не е получено потвърждение“.'],
  ],
  loop: [
    'bed',
    'Опитай да си починеш',
    'Потърси книгата с билета.',
    'Приближи походното легло вдясно от бюрото.',
    [148, 149, '[04:16. Под слушалката има списък. Мокър отпечатък върху името на Павел.]'],
  ],
  friend: [
    'phone',
    'Намери някого, който да остане',
    'Виж отпечатъка под слушалката.',
    'Избери Павел.',
    [
      ...range(151, 157),
      '[Дълга пауза.]',
      159,
      160,
      162,
      '[Павел набира помощ по другата линия. Не затваря.]',
      '10.11 • 23:41. Чинията е още топла.',
    ],
  ],
  emergency: [
    'radio',
    'Приеми повикването',
    'Шести сектор угасна.',
    'Избери 06 и приеми сигнала.',
    range(168, 172),
  ],
  internal: [
    'terminal',
    'Предай аварията',
    'Къде е Елена? Какво вижда?',
    '06, дим, един човек вътре.',
    [175, 176, 177, '23:49 • Приет сигнал ●   Екип на път ○', 180, 182],
  ],
  manual: [
    'maintenance',
    'Намери правилната врата',
    'На касата се чете S-4.',
    'Избери вътрешна S-4, сервизен режим и ' + turns + ' деления наляво.',
    range(202, 217),
  ],
  other: [
    'module',
    'Опитай другия канал',
    'Пробата от август.',
    'Свържи ○ с ║ на деление 7.',
    [
      220,
      221,
      222,
      223,
      '23:54 • Започната външна заявка 06-117.',
      '[Броячът спира. Телефонът звъни.]',
    ],
  ],
  memory: [
    'phone',
    'Вдигни телефона',
    'Защо няма триъгълник?',
    'Приеми обаждането на Радев.',
    range(228, 232),
  ],
  cancel: [
    'terminal',
    'Виж какво помни Виктор',
    'Записът е спрял.',
    'Виж заявката и изчакай или натисни „Отмени“.',
    [234, 235, 236, 238],
  ],
  mute: [
    'radio',
    'Остани на линията',
    'Лампата продължава да свети.',
    'Намали звука до нула или изчакай.',
    [240, '[23:58 • ЗВУК II. Картината прескача.]', ...range(244, 257)],
  ],
  report: [
    'terminal',
    'Свери двата доклада',
    'Служебният доклад започва едва в 00:20.',
    'Зачеркни само липсващите три реда. Подпиши.',
    [
      '11.11 • Подписал OP.04. Екип изпратен в 00:25. Пристигнал в 01:17.',
      'На кутията • Ако си спомням грешно, виж кога угасна лампата.',
    ],
  ],
  timeline: [
    'printer',
    'Сравни ролката с дневника',
    'При отмяна лампата угасва. Един часовник за двете устройства.',
    'Начало, отмяна, разговор. Избери реда за изключване.',
    [
      '[Лампата на сектор 06 примигва.]',
      '23:55 • Линията угасва. 23:58 • Входящ разговор с Радев. Три минути по-късно.',
    ],
  ],
  buffer: [
    'module',
    'Отвори буфера на резервната линия',
    'Вземи номера от ролката и минутата от дневника.',
    'Въведи 06-117 и 23:55.',
    [
      '06-117 • 26.10.88 • S-4. Заверил OP.04. Техническо потвърждение —',
      'Неразрешена промяна. Получателят ще запази копие от проверката.',
      '23:55 • ОТМЕНЕНА ПРЕДИ ИЗПРАЩАНЕ',
    ],
  ],
  audio: [
    'tv',
    'Възстанови независимия звук',
    'Камерата записва входа преди регулатора.',
    'Превърти до 23:58 и избери втората писта.',
    range(282, 286),
  ],
  gain: [
    'tv',
    'Чуй какво е пропуснал Виктор',
    'Входящата линия е отделна.',
    'Усили втората писта.',
    [
      289,
      290,
      291,
      '[00:12 • Лампата угасва. Вентилаторът остава. От сервизното се чува „…до долния вход“.]',
    ],
  ],
  cover: [
    'door',
    'Разчети контролера на изхода',
    'Виж листчето на ключа.',
    'Постави ключа и наложи двете половини на S-4.',
  ],
  finalLink: [
    'module',
    'Намери сигнала от шести',
    'Знаците се виждат през отворите.',
    'Възстанови ○ и ║ на 7 и избери зелената линия.',
    [297, '[При опит за отговор остава само носещият сигнал.]'],
  ],
  locate: [
    'phone',
    'Предай местоположението на Радев',
    'Иво е с Павел.',
    'Обади се за долния вход при синята бариера.',
    [301, 303],
  ],
  route: [
    'map',
    'Провери пътя за спасителите',
    'Свлачището е над моста.',
    'Проследи пътя покрай реката до синята бариера.',
  ],
  review: [
    'terminal',
    'Прегледай външната заявка',
    'Виж какво ще получат спасителите.',
    'Подготви медицинска помощ за един пострадал в сектор 06.',
    [310],
  ],
  decision: [
    'terminal',
    'Реши как да използваш резерва',
    '40 дистанционно. 25 за заявка. 15 за местния механизъм.',
    'Изпрати или отмени. Отказът е обратим до потвърждение при изхода.',
  ],
  remote: [
    'door',
    'Избери дистанционно или се върни',
    'Прегледът не струва заряд.',
    'При вратата потвърди дистанционно или се върни на терминала.',
  ],
  confirm: [
    'map',
    'Уточни достъпа с диспечера',
    'Виж записа на Павел.',
    'Потвърди синята бариера.',
    [326],
  ],
  local: [
    'door',
    'Освободи механизма отвътре',
    'Виж инструкцията за Елена в дневника.',
    'Сервизен режим, ' + turns + ' деления наляво и потвърждение.',
    ['[Метален удар. Тишина. Лампата светва зелено.]'],
  ],
  leave: [
    'door',
    'Бутни вратата или вземи копията',
    'Принтерът е на отделна линия.',
    'Можеш да вземеш доказателствата от принтера преди да излезеш.',
  ],
  end: ['door', 'Смяната приключи', '', ''],
}

export function newGame() {
  return {
    step: 'hello',
    past: 0,
    stage: 0,
    locked: false,
    energy: 100,
    channel: 4,
    drawer: false,
    bureau: false,
    cabinet: false,
    folder: false,
    plate: false,
    readingFiles: false,
    key: false,
    copies: false,
    passedWindow: false,
    rollFound: false,
    ready: false,
    selector: 0,
    ending: '',
    inserted: 0,
    done: [],
    bag: ['Ключове от шофьора'],
    logs: {
      Назначение:
        'Север • Станция № 4. 17 ноември 1988 г.\nСутринта чакай колата при моста. Телефонът е вляво от прозореца.',
    },
    sequence: [],
    path: [],
    patch: [-1, -1, -1],
    plug: -1,
    freq: 1,
    phase: 0,
    knocks: '',
    cuts: [0, 1, 2, 3, 4, 5],
    picked: -1,
    marked: [],
    hour: 21,
    minute: 12,
  }
}
export const site = (s) => steps[s.step][0]
export const clock = (s) => s.frameTime?.slice(-5) ||
  String(s.hour).padStart(2, '0') + ':' + String(s.minute).padStart(2, '0')
export function remember(s, k, v) {
  s.logs[k] = v
}
export function have(s, name) {
  if (!s.bag.includes(name)) s.bag.push(name)
}
export const times = {
  overtime: '21:04',
  august: '16:12',
  loop: '04:16',
  emergency: '23:47',
  internal: '23:49',
  manual: '23:50',
  other: '23:54',
  memory: '23:55',
  report: '07:10',
  drawing: '21:44',
  play2: '21:44',
  reconnect: '22:19',
  timeline: '23:31',
  cover: '23:47',
}
export function enter(s, id) {
  s.step = id
  if (times[id]) [s.hour, s.minute] = times[id].split(':').map(Number)
}
export const starts = ['', 'overtime', 'august', 'loop']
export function play(s, n) {
  if (s.past || !n || !(s.step === 'play' + n || s.done.includes(n))) return false
  s.returnTo = {
    // Discard provisional logs on stop and on repeat viewings.
    logs: {...s.logs},
    step: s.step,
    inserted: s.inserted,
    hour: s.hour,
    minute: s.minute,
    channel: s.channel,
    patch: s.patch,
    phase: s.phase,
    aligned: s.aligned,
    checked: s.checked,
    cabinet: s.cabinet,
    shelfTime: s.shelfTime,
  }
  s.patch = [-1, -1, -1]
  s.phase = 0
  s.checked = s.aligned = false
  s.cabinet = false
  s.shelfTime = 0
  s.plate = false
  s.past = n
  s.inserted = 0
  enter(s, starts[n])
  return true
}
export function eject(s, completed = false) {
  const n = s.past
  if (!n) return
  const firstViewing = completed && s.returnTo.step === 'play' + n
  const tapeLogs = s.logs
  Object.assign(s, s.returnTo)
  if (firstViewing) s.logs = tapeLogs
  delete s.returnTo
  s.past = 0
  if (firstViewing) {
    s.inserted = n
    s.done.push(n)
    // Тайникът може вече да е намерен. Тогава няма какво да се повтаря.
    enter(s, ['', s.drawing ? 'play2' : 'drawing', 'reconnect', 'timeline'][n])
    s.stage = n * 2
  }
}
export const formStatus = (s) =>
  s.signed ? 'Приключено • Заверил OP.04 • Техническо потвърждение —' : 'Отворено • Няма подпис'
export const record06 =
  '06-117    23:54    Начало\n06-117    23:5■    Отмяна OP.04\n23:58    Разговор с Радев'
export const instructions =
  'S-4 • Сервизен режим. ' +
  turns +
  ' деления наляво. Потвърди на зелено. При червена лампа е необходим ремонт.\n05, 12, 19.10 • Отложено\n26.10 • Приключено от OP.04 без техник.'
export const connected = (d) => d.from === '○' && d.to === '║' && +d.level === 7
// Единствен вход за успешно действие. Проверяваме мястото преди да променим заряда.
export function solve(s, place, d = {}) {
  const id = s.step,
    a = steps[id]
  if (place !== site(s) || id === 'end') return 'Тук няма активна задача.'
  let next = Object.keys(steps)[Object.keys(steps).indexOf(id) + 1]
  let speech = a[4] || []
  switch (id) {
    case 'play1':
    case 'play2':
    case 'play3':
      if (s.inserted !== +id.at(-1) || !play(s, s.inserted)) return 'Постави касетата.'
      next = null
      break
    case 'hello':
    case 'overtime':
    case 'memory':
    case 'boss':
    case 'friend':
      if (!d.line) return 'Избери линия на телефона.'
      if (d.line !== (id === 'friend' ? 'Павел' : 'Радев'))
        return id === 'friend' ? 'Никой не вдига. Кое име е под мокрия отпечатък?' : 'Търси началника на смяната.'
      break
    case 'roster':
      if (d.date !== '17.11') return 'Провери датата на назначението.'
      remember(
        s,
        'График',
        '26.10 и до 14.11 • Виктор. 15–16.11 • Централа. 17.11 • Нов оператор. OP.04 е номер на поста.',
      )
      break
    case 'test':
    case 'reply':
    case 'callback':
    case 'emergency':
      if (!d.held) return 'Задръж бутона до края на предаването.'
      if (s.channel !== (id === 'test' ? 4 : 6))
        return id === 'test' ? 'Тук няма централа. Виж картончето до радиото.' : 'Само шум. Провери номера на сектора.'
      break
    case 'spare':
      if (d.block !== 'B') return 'Само приемане. Нужен е и предавател.'
      have(s, 'Блок Б')
      break
    case 'install':
      if (!d.fitted) return 'Гнездото е празно.'
      s.energy = 80
      s.test = true
      remember(
        s,
        'Резерв',
        'Временен ремонт × 3. Дистанционно отключване 40. Външна помощ 25. Местно освобождаване 15.',
      )
      break
    case 'jobs':
    case 'backlog':
      if (!d.one || !d.two) return 'Остават необработени задачи.'
      remember(s, id === 'jobs' ? 'Доставка' : 'Извънреден труд', d.one + ' / ' + d.two)
      break
    case 'partner':
      if (d.name?.trim().toLowerCase() !== 'иво') return 'Павел вече фигурира. Кой е с него?'
      remember(s, 'С кого', '06 • Павел и Иво. Разрешен достъп само до служебния вход.')
      break
    case 'water':
      if (d.sector !== '06') return 'Провери къде са записани Павел и Иво.'
      if (d.issue !== 'Вода') return 'Какво е стигнало до таблото?'
      remember(s, 'Вода при таблото', '06 • Чака потвърждение.')
      break
    case 'folder':
      have(s, 'Папка 06')
      break
    case 'sign':
    case 'falseSign':
      if (!['sign', 'wait'].includes(d.which) || (id === 'falseSign' && d.which !== 'sign'))
        return 'Виктор вече гледа часовника.'
      if (id === 'sign') {
        s.signed = d.which === 'sign'
        remember(s, '17.11 • Предаване', formStatus(s))
      } else
        remember(
          s,
          '26.10 • Заверка',
          'Техническо потвърждение —. Подписал OP.04. Смяна на Виктор.',
        )
      break
    case 'handle':
      have(s, 'S-4 • половина I')
      break
    case 'tomorrow':
      s.inserted = 0
      remember(s,'18.11 • OP.04','Всички случаи приключени.')
      break
    case 'kit':
      have(s, 'VHS 01')
      break
    case 'jam':
      if (d.roll !== 2) return 'Хартията още е накриво.'
      break
    case 'plate':
    case 'drawing':
      if (!d.press) return 'Рафтът опира в нещо.'
      if (id === 'drawing') discover(s, 'drawing')
      break
    case 'august':
    case 'reconnect':
    case 'other':
    case 'finalLink':
      if (!d.from || !d.to) return 'Свържи и двата края на кабела.'
      if (d.from !== '○') return 'Няма сигнал от сектор 06. Провери източника.'
      if (d.to !== '║') return 'Ехо в слушалките. Потърси външната линия.'
      if (!connected(d)) return 'Мелодията прекъсва. Настрой плъзгача за четири ноти.'
      if (id === 'august')
        remember(
          s,
          'Е + В',
          'Август • ○ сектор 06 → ║ външна линия. Молив на деление 7. Четири ноти, три лампи.',
        )
      if (id === 'reconnect') {
        s.energy = 60
        s.unlatched = true
      }
      if (id === 'finalLink') {
        if (!s.cover || !s.verified || !s.listened || d.light !== 'III')
          return 'Избери зелената лампа.'
        s.signal = true
      }
      break
    case 'order':
      remember(s, 'Заповед за закриване', 'Елена е загинала. Върнете вещите на семейството.')
      break
    case 'roll':
      if (!s.key) return 'Вземи ключа преди разписката.'
      if (!s.rollFound && !d.moved) return 'Премести празната ролка надясно.'
      remember(s, 'Контролна ролка', record06)
      have(s, 'Лента 06-117')
      break
    case 'returned':
      have(s, 'VHS 03')
      break
    case 'internal':
    case 'review':
      if (d.sector !== '06') return 'Линията на повикването е от друг сектор.'
      if (d.people !== '1') return id === 'internal' ? 'Колко души са зад вратата?' : 'Павел говори. Колко души не могат да станат?'
      if (d.issue !== (id === 'internal' ? 'Дим' : 'Медицинска помощ'))
        return id === 'internal' ? 'Какво вижда Елена зад таблото?' : 'Каква помощ е нужна на Иво?'
      break
    case 'manual':
      if (d.page !== 'S-4') return 'Елена • Тук втори лост няма.'
      if (d.mode !== 'Сервиз') return 'Първо прочети режима от листа.'
      if (+d.notch !== -turns) return 'Провери посоката и броя деления на листа.'
      remember(s, 'Врата S-4', instructions)
      break
    case 'mute':
      if (+d.volume !== 0) return 'Лампата още свети.'
      break
    case 'report':
      if (d.cross !== '012') return 'Свери само разликите. Автоматът е вписан и на двата листа.'
      break
    case 'timeline':
      if (d.cards !== '201') return 'Подреди трите събития от най-ранното към най-късното.'
      if (d.proof !== 'off')
        return 'Коя промяна на лампата доказва часа на отмяната?'
      remember(
        s,
        'Дневник на линията',
        '23:54 включена. 23:55 изключена. 23:58 Радев. Предадени заявки 0.',
      )
      break
    case 'buffer':
      if (!/^06-?117$/.test(d.code?.trim())) return 'Номерът не съвпада с контролната ролка.'
      if (!/^23:?55$/.test(d.time?.trim())) return 'За тази минута няма отмяна. Виж кога угасва лампата.'
      s.verified = true
      break
    case 'audio':
      if (d.track !== 'II') return 'Чува се само вентилаторът. Потърси входа преди регулатора.'
      if (d.time !== '23:58') return 'Тук няма разговор с Радев. Свери часа с ролката.'
      break
    case 'gain':
      if (!(+d.volume >= 65)) return 'Има още глас под шума.'
      s.listened = true
      s.patch = [-1, -1, -1]
      s.checked = s.aligned = false
      s.energy = 40
      s.stage = 8
      s.locked = true
      remember(
        s,
        'Трите минути',
        'Виктор е отменил сам. Радев звъни три минути по-късно и одобрява. Елена остава на линия до 00:12.',
      )
      break
    case 'cover':
      if (!s.key || !s.drawing || !d.overlay) return 'Постави ключа и събери схемата.'
      s.cover = true
      break
    case 'locate':
      if (d.line !== 'Радев') return 'Началникът на смяната чака на другата линия.'
      if (d.where !== 'Долен вход') return 'Павел вече е изнесъл Иво. При кой вход са?'
      if (d.color !== 'Синя') return 'Свери цвета на бариерата с думите на Павел.'
      speech = [301, 303, s.signed ? 306 : 308]
      break
    case 'route':
    case 'confirm':
      if (!d.path) return 'Избери път до сектор 06.'
      if (d.path !== 'Река') return d.path === 'Портал' ? 'От портала остават двайсет минути пеша.' : 'Свлачище над моста. Горният път е прекъснат.'
      if (d.color !== 'Синя') return 'Пътят е проходим. Провери отново цвета на бариерата.'
      s.path = [0, 3, 4, 5]
      remember(
        s,
        'Достъп до сектор 06',
        'По реката до долния вход. Синя бариера. Горният път е прекъснат.',
      )
      if (id === 'route') speech = ['01 → 04 → 05 → 06   •   Долният път е проходим.']
      break
    case 'decision':
    case 'remote':
      if (!s.signal || s.energy !== 40 || !s.verified || !s.cover || !s.listened)
        return 'Линията не е готова.'
      if (id === 'decision' && d.choice === 'send') {
        s.energy = 15
        next = 'confirm'
        speech = [324]
      } else if (id === 'decision' && d.choice === 'cancel') {
        next = 'remote'
        speech = [320]
      } else if (id === 'remote' && d.choice === 'remote') {
        s.energy = 0
        s.ending = 'Unanswered'
        remember(s, 'Разписка • 06-117', 'Павел и Иво\nВъншна заявка • не е изпратена.')
        next = 'leave'
        speech = [337, 339]
      } else return 'Избери действие.'
      break
    case 'local':
      if (d.mode !== 'Сервиз' || d.notch !== -turns || s.energy !== 15) {
        setSelector(s,'',0)
        return 'Червена лампа. Селекторът се връща на нула без разход.'
      }
      s.energy = 0
      s.ending = 'Answered'
      remember(s,'18.11 • OP.04','Всички случаи приключени. [Зачеркнато] Предадено на външна служба.')
      break
    case 'leave':
      if (!s.ending || s.energy) return 'Заключено.'
      speech = [s.ending === 'Answered' ? 331 : 341]
      break
  }
  if (id === 'audio')
    remember(
      s,
      '23:58 • Вход преди регулатора',
      speech.map((n) => linesBG[n].join(' • ')).join('\n'),
    )
  if (speech.length && !(s.past && s.done.includes(s.past))) remember(s, a[1], speech.map((n) => linesBG[n]?.join(' • ') || n).join('\n'))
  if (['plate', 'august', 'report'].includes(id)) eject(s, true)
  else if (next) enter(s, next)
  return speech
}
export function ending(s) {
  const result =
    s.ending === 'Answered'
      ? 'Иво е евакуиран жив. Поискано е обяснение за използването на резервния канал. ' +
        (s.signed
          ? 'Изискана е справка кой е заверил протокола без техническо потвърждение.'
          : 'Предаването на оборудването остава спряно до оглед.')
      : 'Няма справка за Иво. Не знаеш дали Павел е говорил на живо и дали дежурният е стигнал до бариерата.'
  return (
    result +
    (s.copies
      ? ' Комисията прие оригиналната лента. Виктор ще даде показания след лечението си.'
      : '')
  )
}

// A single tape can span several days. All displays use the same timeline.
export function shiftDate(s) {
  if (s.frameTime) return s.frameTime.slice(0,8)
  if (s.past !== 3) return dates[s.past]
  if (s.step === 'report') return dates[5]
  return dates[['loop','friend'].includes(s.step) ? 3 : 4]
}
export const missing = s => s.frameTime ? s.frameTime.endsWith('23:55') : s.past === 3 && ['memory','cancel','mute'].includes(s.step)
export const tapeStamp = s => (missing(s) ? '■ ' : '▶ ') + 'VHS 0' + s.past + '  ' + (s.frameTime || shiftDate(s) + '  ' + clock(s))

// solve advances before the actors finish. Stamp each intervening shot with
// the time of its evidence, then let the next playable step take over.
export function cueTime(s,event,id) {
  delete s.frameTime
  if (s.past !== 3) return
  if (event === 'friend')
    s.frameTime = typeof id === 'string' && id.includes('23:41') ? '10.11.88  23:41' : '14.11.88  04:16'
  if (event === 'emergency') s.frameTime = '10.11.88  23:47'
  if (event === 'internal') s.frameTime = '10.11.88  '+(+id>=180 ? '23:50' : '23:49')
  if (event === 'manual') s.frameTime = '10.11.88  '+(+id>=214 ? '23:52' : '23:50')
  if (event === 'other' && !String(id).includes('Броячът')) s.frameTime = '10.11.88  23:54'
  if (event === 'mute' && id===240) s.frameTime = '10.11.88  23:55'
  if (event === 'mute' && typeof id === 'string') s.frameTime = '10.11.88  23:58'
}

// These discoveries can happen outside the active task. They never advance
// the route or charge the battery.
export function discover(s,item) {
  if (s.past) return
  if (item === 'drawing') {
    s.drawing = true
    have(s, 'S-4 • половина II')
    have(s, 'VHS 02')
    remember(s, steps.drawing[1], steps.drawing[4].join('\n'))
  }
  if (item === 'key' && s.unlatched) {
    s.key = true
    have(s,'Сервизен ключ')
  }
  if (item === 'roll' && s.unlatched) {
    s.rollFound = true
    remember(s,'Контролна ролка',record06)
    have(s,'Лента 06-117')
  }
  if (item === 'copy' && s.step === 'leave') {
    s.copies = true
    have(s,'Оригинали за комисията')
  }
}
export function reopen(s) {
  if (s.step === 'remote' && !s.ending && s.energy === 40) enter(s,'decision')
}
export function setSelector(s,mode,notch) {
  s.selector = notch
  s.ready = mode === 'Сервиз' && notch === -turns
}
