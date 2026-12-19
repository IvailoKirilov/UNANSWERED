import { workstations, currentDuty, lampMode, evidenceMode, radioDisplay, amps, towers, dates } from './game.js'
const $ = (id) => document.getElementById(id)
const pad = (n) => String(n).padStart(2, '0')
const panels = {
  terminal: ['DT–4','Duty terminal','Use the handset for incoming calls. VERIFY reads the file. FILE signs it. ERASE requires a deletion order.', s => s.purge ? 'ERASE / VERIFY' : s.locked ? 'INTERLOCK' : 'LINE 04'],
  radio: [
    'RX–8',
    'Radio',
    'Click or scroll on the dial. Press LISTEN to monitor the selected channel.',
    radioDisplay,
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
    'Emergency bus',
    'Raise feeds in order. Click a raised lever to reset. Hold F while pressing TEST.',
    (s) =>
      s.sequence.reduce((n, j) => n + amps[j], 0) +
      ' A   /   ' +
      (!s.stage ? 'MAINS' : s.test || s.past === 1 ? 'FUSED' : 'OPEN'),
  ],
  clock: [
    'RC–1',
    'Relay clock',
    'Each click adds one. Scroll down to turn backwards. Hold F and press RELEASE.',
    (s) => pad(s.hour) + ' : ' + pad(s.minute),
  ],
  archive: [
    'PA–8',
    'Pulse archive',
    'Enter short and long pulses. A failed sequence resets the latch.',
    (s) =>
      s.archive && !s.past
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
  const lamps = id === 'map' && lampMode(s)
  const evidence = id === 'editor' && evidenceMode(s)
  const duty = currentDuty(s)
  const elsewhere = duty.id !== id
  const status = lamps ? lamps + ' / ' + s.lamps.filter(Boolean).length + ' LIT'
    : evidence ? evidence + ' / ' + (s.marked.map(i => towers[i]).join(' › ') || '0 OF 3')
    : id === 'editor' && s.sealed ? 'SEALED'
    : id === 'editor' && s.excised && s.past === 3 ? 'OFFICE COPY'
    : id === 'map' && s.past === 1 && s.proved ? 'TEST PASSED'
    : id === 'map' && !s.past && s.isolated && s.stage < 9 ? 'PAIR ISOLATED'
    : id === 'map' && !s.past && s.stage === 9 && !s.key ? 'KEY REQUIRED'
    : read(s)
  const key = id + '|' + s.past + '|' + status + '|' + duty.id + '|' + duty.goal
  if (panel.dataset.reading === key) return
  panel.dataset.reading = key
  $('tag').textContent = 'FRS   /   ' + serial
  $('instrumentName').textContent = title
  $('operation').textContent =
    elsewhere ? 'Current duty · ' + workstations[duty.id][0] + ' — ' + duty.goal + '. Q to step back. I for station layout.'
    : id === 'terminal' ? duty.goal + '. ' + (s.purge ? 'VERIFY keeps both records. ERASE permanently deletes them.' : 'The phone is the black handset on the left.')
    : id === 'bus' && (s.past === 1 || !s.stage) ? 'Safety test. Leave the breakers down. Hold F while pressing TEST.'
    : id === 'bus' && !s.test ? 'Fit the ceramic fuse in the round socket below the breakers.'
    : id === 'radio' && s.incoming ? 'Press SEND once to reply on the same channel.'
    : id === 'radio' && s.forwarded ? 'Press SEND to answer.'
    : id === 'radio' && s.armed ? 'F + SEND for two seconds forwards both calls. FAULT requests deletion.'
    : id === 'archive' && s.archive && !s.past ? 'Take the cassette from the open tray.'
    : id === 'map' && !s.past && s.stage === 9 && s.key ? 'Trace connected sites around the isolated pair. Repeat a site to clear. Press LINK to check.'
    : id === 'scope' && s.stage === 10 ? 'No reference. Check Calibration in the field log. Set RATE and PHASE, then press LOCK.'
    : lamps ? 'A contact toggles itself and every directly connected lamp. LINK checks the bank. Use the socket to reset.'
    : evidence ? 'Touch a cut to review and mark it. Tap again to unmark. JOIN commits three marks. Review transcripts in the log.'
    : id === 'map' && s.past === 2 ? 'Select the inspection site, then SIGN the certificate.' : guide
  $('meter').textContent = status
}
export function sheet(title, text, s, page) {
  const era = page ? s.logEra[title] : s.past
  const duty = currentDuty(s)
  const [station, location] = workstations[duty.id]
  const overview = !page && title === 'Current duty'
  $('floorplan').hidden = !overview
  if (overview) {
    for (const spot of $('floorplan').querySelectorAll('[data-spot]')) {
      spot.classList.toggle('here', spot.dataset.spot.split(' ').includes(duty.id))
    }
    text = duty.goal + '\n' + location
  }
  $('subject').textContent = overview ? station : title
  $('fileNumber').textContent =
    (page ? 'FILE 04–' + page : 'SHIFT 04') +
    '   /   ' +
    dates[era] +
    (era ? '  •  VHS ' + pad(era) : '  •  LIVE')
  $('entry').textContent = text
  $('entry').parentElement.scrollTop = 0
}
export function holdScreen(game) {
  document.body.classList.add('paused')
  $('menu').querySelector('h1').textContent = 'SHIFT PAUSED'
  $('slug').textContent = 'Relay 04   /   ' + dates[game.state.past]
  $('intro').textContent = game.goal()
  $('serviceStatus').textContent = 'Line on hold'
  $('timecode').textContent = game.state.past ? 'PLAY   0' + game.state.past : 'LIVE    /    04'
}
