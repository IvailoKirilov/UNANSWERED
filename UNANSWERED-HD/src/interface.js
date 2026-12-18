import { channels, amps, towers, dates } from './game.js'
const $ = (id) => document.getElementById(id)
const pad = (n) => String(n).padStart(2, '0')
const panels = {
  radio: [
    'RX–8',
    'Transceiver',
    'Click or scroll on the dial. Press LISTEN to monitor the selected channel.',
    (s) =>
      'CH ' +
      channels[s.channel] +
      '   /   ' +
      (s.armed ? 'ON AIR' : s.past === 3 && s.buried ? 'STATIC' : 'RECEIVE'),
  ],
  editor: [
    'TE–6',
    'Tape editor',
    'Pick two cuts to exchange them. JOIN tests the complete reel.',
    (s) =>
      s.joined ? 'MASTER JOINED' : s.picked < 0 ? 'SIX TRACKS' : towers[s.picked] + ' LIFTED',
  ],
  patch: [
    'PB–3',
    'Patch bay',
    'Select a source on the left, then its destination on the right. CHECK tests the circuit.',
    (s) => (s.checked ? 'CONTINUITY OK' : s.patch.filter((i) => i >= 0).length + ' / 3 WIRED'),
  ],
  scope: [
    'PM–2',
    'Phase monitor',
    'Turn RATE and PHASE with a click or the wheel. LOCK samples both traces.',
    (s) =>
      !s.checked ? 'NO INPUT' : s.aligned ? 'LOCKED' : 'RATE ' + s.freq + '   PHASE ' + s.phase,
  ],
  bus: [
    'EB–5',
    'Relay bus',
    'Raise feeds in sequence. A raised lever clears the bank. Hold F while pressing TEST.',
    (s) =>
      s.sequence.reduce((n, j) => n + amps[j], 0) +
      ' A   /   ' +
      (s.test || s.past === 1 ? 'FUSED' : 'OPEN'),
  ],
  clock: [
    'RC–1',
    'Relay clock',
    'Click or scroll over HOUR and MIN. Hold F while pressing RELEASE.',
    (s) => pad(s.hour) + ' : ' + pad(s.minute),
  ],
  archive: [
    'PA–8',
    'Pulse archive',
    'Enter short and long pulses. A failed sequence resets the latch.',
    (s) =>
      s.archive && s.past !== 4
        ? 'RELEASED'
        : s.knocks.replaceAll('.', '• ').replaceAll('-', '━ ') + '· '.repeat(8 - s.knocks.length),
  ],
  map: [
    'RT–6',
    'Route board',
    'Start at the override socket. Trace connected sites. Repeat a site to clear.',
    (s) =>
      s.past === 2
        ? s.span
          ? 'SITE MARKED'
          : 'SURVEY'
        : s.stage >= 10
          ? 'LINK ONLINE'
          : s.key
            ? s.path.length + ' SITES'
            : 'SEALED',
  ],
}
export function equipment(id, s) {
  const panel = $('instrument')
  panel.hidden = !id
  if (!id) return
  const [serial, title, guide, read] = panels[id]
  const status = read(s)
  const key = id + '|' + s.past + '|' + status
  if (panel.dataset.reading === key) return
  panel.dataset.reading = key
  $('tag').textContent = 'FRS   /   ' + serial
  $('instrumentName').textContent = title
  $('operation').textContent =
    id === 'map' && s.past === 2 ? 'Select the inspection site, then SIGN the certificate.' : guide
  $('meter').textContent = status
}
export function sheet(title, text, s, page) {
  $('subject').textContent = title
  $('fileNumber').textContent =
    (page ? 'FILE 06–' + page : 'SHIFT 06') +
    '   /   ' +
    dates[s.past] +
    (s.past ? '  •  VHS ' + pad(s.past) : '  •  LIVE')
  $('entry').textContent = text
  $('entry').parentElement.scrollTop = 0
}
export function holdScreen(game) {
  document.body.classList.add('paused')
  $('menu').querySelector('h1').textContent = 'SHIFT PAUSED'
  $('slug').textContent = 'Relay 06   /   ' + dates[game.state.past]
  $('intro').textContent = game.goal()
  $('serviceStatus').textContent = 'Line on hold'
  $('timecode').textContent = game.state.past ? 'PLAY   0' + game.state.past : 'LIVE    /    06'
}
