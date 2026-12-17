export const lines = ['PINE', 'LAKE', 'FIRE', 'RIDGE', 'BASE']
export const order = [3, 0, 4]
export const titles = ['', 'Induction', 'Overtime', 'Dead air']
export const dates = ['22 NOV 91', '04 MAR 89', '12 OCT 90', '21 NOV 91']
export const channels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
export const towers = ['PINE', 'LAKE', 'MILL', 'HILL', 'FIRE', 'BASE']
export const pulse = '.--.'
export const route = [0, 3, 4, 5]
export function newGame() {
  return {
    past: 0,
    stage: 0,
    drawer: false,
    cabinet: false,
    archive: false,
    fuse: false,
    key: false,
    test: false,
    trained: false,
    span: false,
    heard: false,
    memo: false,
    buried: false,
    hour: 12,
    minute: 0,
    channel: 0,
    sequence: [],
    knocks: '',
    path: [],
    armed: false,
    logs: {
      Appointment:
        'First shift · Relay 06\n“Martin Vale resigned of his own accord. All incidents closed. Equipment certified.”\nHis coat is still on the hook. Someone has scratched HELP into the desk drawer.',
    },
  }
}
const goals = [
  'Search Martin’s desk',
  'Play VHS I at the television',
  'Restore the emergency bus',
  'Search the supply locker',
  'Play VHS II',
  'Recover the field signal',
  'Open the pulse archive',
  'Play VHS III',
  'Recover the override key',
  'Bypass the failed span',
  'Answer the live call',
  'Leave the station',
]
const hints = [
  'Look down at the drawer under the left end of the long desk. Open it, then look inside.',
  'Click the television or deck. The next cassette loads automatically.',
  'On the relay panel, fit the ceramic fuse from the supply locker. Follow the line names in the log, then hold F and click TEST.',
  'The tall green locker beside the exit has a second shelf. Take the next tape.',
  'Use the VHS deck beside the radio to revisit the inspection.',
  'Compare the signed report in your log with the channel directory above the desk. Use the wheel on the receiver, then click LISTEN.',
  'Copy the burst from the log on the short and long keys of the low archive near the door. Take the cassette inside.',
  'Play the last recording at the CRT.',
  'The relay clock has two adjustable hands. Match the time in the dead air log. Hold F and click RELEASE.',
  'Fit the key to the wall map. Trace a path from Pine to Base along printed lines, avoiding the failed tower and its spur. Click LINK.',
  'Find the rescue frequency in the induction note. Listen on that channel. Keep F held while holding SEND for 2 seconds.',
  'Click the steel exit door.',
]
export function objective(s, hint = false) {
  if (s.past === 1 && !s.trained)
    return hint
      ? 'Read the sheet on the desk. Use the wheel over the radio dial to find rescue, then click LISTEN.'
      : 'Martin  /  Call Elena on rescue'
  if (s.past === 1)
    return hint
      ? 'Inspect the west relay rack. Hold F while clicking TEST.'
      : 'Martin  /  Run the relay test'
  if (s.past === 2 && s.memo && !s.span)
    return hint
      ? 'Click the site named in the order on the route board.'
      : 'Martin  /  Mark the inspection site'
  if (s.past === 2)
    return s.memo ? 'Martin  /  Sign at the wall map' : 'Martin  /  Read the desk order'
  if (s.past === 3 && !s.heard)
    return hint
      ? 'Listen to the frequency for the tower you certified. Check the directory.'
      : 'Martin  /  Find Elena’s distress call'
  if (s.past === 3)
    return s.buried
      ? 'Martin  /  Inspect the stopped clock'
      : 'Martin  /  File the call at the radio'
  return (hint ? hints : goals)[s.stage]
}
export function tape(s) {
  return { 1: 1, 4: 2, 7: 3 }[s.stage] || 0
}
function finish(s, title, note) {
  s.logs[title] = note
  s.past = 0
  s.stage++
  s.channel = 0
  return note
}
export function act(s, id, { safe = false, delta = 1 } = {}) {
  const n = Number(id.slice(-1))
  if (id === 'door')
    return s.stage === 11 ? 'ESCAPED' : 'LOCKDOWN   /   One emergency still pending.'
  if (id === 'coat')
    return (s.logs['Pocket note'] =
      'A folded bus ticket. Tomorrow, two seats. On the back in pencil — “Dad, please come this time.”')
  if (s.past && id !== 'directory') {
    if (s.past === 1 && id === 'paper')
      return (s.logs.Training =
        'NEW STARTS   /   Set the receiver one channel below H. Listen for Elena before touching the breakers.')
    if ((s.past === 1 || s.past === 3) && id === 'tune') {
      s.channel = (s.channel + delta + 8) % 8
      return 'Channel ' + channels[s.channel]
    }
    if (s.past === 1 && id === 'listen') {
      if (s.channel !== 6) return 'No reply. Check the training sheet on the desk.'
      s.trained = true
      return 'ELENA   /   “Six, I hear you. Go to the relay panel and run a test. Keep your finger on the safety.”'
    }
    if (s.past === 1 && id === 'test') {
      if (!s.trained) return 'Call Elena on rescue first.'
      if (!safe) return 'Hold F to lift the safety cover, then click TEST.'
      return finish(
        s,
        'I · Line test',
        'Elena’s way to remember the breakers — start on the mountain crest, then the evergreen, then headquarters. Only those three. Rescue listens on G.\nI called her back twice to be sure. First day nerves.',
      )
    }
    if (s.past === 2 && id === 'paper') {
      s.memo = true
      return (s.logs.Order =
        'SUPERVISOR   /   The lake span can wait. Sign it off at the map tonight or I give your shifts to someone else.')
    }
    if (s.past === 2 && s.memo && id.startsWith('node')) {
      s.span = n === 1
      return s.span
        ? 'LAKE / Inspection outstanding. Press SIGN to certify.'
        : 'Wrong site. Check the supervisor’s order.'
    }
    if (s.past === 2 && id === 'link') {
      if (!s.memo) return 'An unsigned inspection. The work order is on my desk.'
      if (!s.span) return 'Select the site mentioned in the order first.'
      return finish(
        s,
        'II · Carbon copy',
        'I certified LAKE from this desk. The entire MILL spur hangs off it. Elena’s still working that line.\nOne signature buys me Sundays with my boy. I’ll check it myself tomorrow.',
      )
    }
    if (s.past === 3 && id === 'listen') {
      if (s.channel !== 4) return 'No voice here. Which line did I sign off?'
      s.heard = true
      return 'ELENA   /   “Martin, the anchors tore out. Send a crew.”\nSUPERVISOR   /   “Your name is on that report. I only hear static.”'
    }
    if (s.past === 3 && id === 'file') {
      if (!s.heard || s.channel !== 4) return 'Locate the transmission first.'
      s.buried = true
      return 'ELENA   /   “The ladder’s gone. Martin? I can hear you breathing.”\nFILED AS STATIC. The clock stops.'
    }
    if (s.past === 3 && id === 'clock' && s.buried)
      return finish(
        s,
        'III · Dead air',
        '02:35. I hid the bypass key in the clock and took the tape out.\nThe red light stayed on. Who’s filming me now?',
      )
    return 'The tape pulls me back.  /  ' + objective(s)
  }
  switch (id) {
    case 'paper':
      return (s.logs['Duty card'] =
        'EQUIPMENT SERVICE\nSpare fuses in green locker. Test breakers in training order. Field bursts open the pulse archive. Clock stores a key at the last fault time.\nRadio directory above desk.')
    case 'directory':
      return (s.logs.Directory =
        'PINE B   /   LAKE E   /   MILL C   /   HILL H   /   FIRE D   /   BASE A')
    case 'drawer':
      s.drawer = !s.drawer
      return s.drawer ? 'A cassette. Someone scratched HELP into the wood.' : 'Drawer closed.'
    case 'locker':
      s.cabinet = !s.cabinet
      return 'SUPPLY   /   Emergency stock'
    case 'fuse':
      if (s.cabinet && !s.fuse) {
        s.fuse = true
        s.logs.Fuse = 'Ceramic bridge · Fits the emergency bus.'
        return 'Taken  /  Ceramic fuse'
      }
      break
    case 'vhs1':
    case 'vhs2':
    case 'vhs3':
      if (s.stage === [0, 3, 6][n - 1] && [s.drawer, s.cabinet, s.archive][n - 1]) {
        s.stage++
        s.logs['VHS ' + n] = titles[n] + ' · ' + dates[n]
        return 'Taken  /  VHS ' + n + '   ' + titles[n]
      }
      break
    case 'tv':
      if (tape(s)) {
        s.past = tape(s)
        s.channel = 0
        return [
          '',
          'First day. Elena left a training sheet on the desk.',
          'A second double shift. There’s an order on my desk.',
          'That voice on the lake line. I need to listen.',
        ][s.past]
      }
      return 'AUTO PLAY   /   No unplayed tape.'
    case 'socket':
      if (!s.fuse) return 'Empty socket. Find a spare in supply.'
      s.test = true
      s.logs.Fuse = 'Installed · emergency bus'
      return 'Bridge seated.'
    case 'test':
      if (s.stage >= 3) return 'Emergency bus online.'
      if (!safe) return 'Hold F and click TEST.'
      if (s.stage !== 2 || !s.test) return 'Needs induction playback and a working fuse.'
      if (s.sequence.join() !== order.join()) {
        s.sequence = []
        return 'Wrong feed order. Breakers tripped.'
      }
      s.stage++
      return 'BUS ONLINE   /   Supply tape released.'
    case 'tune':
      if (s.stage < 5) return 'No field carrier. Check the tapes.'
      s.channel = (s.channel + delta + 8) % 8
      return 'Channel ' + channels[s.channel]
    case 'listen':
      if (s.stage < 5) return 'Receiver offline.'
      if (s.stage === 10 && s.channel === 6) {
        s.armed = true
        return (s.logs['Live call'] =
          '“Relay Six? This is the relief crew. We found her harness. The span is moving. Get us out.”\nSUPERVISOR   /   File it as interference. Your review is Monday.')
      }
      if (s.channel !== 4) return 'Rain. A breath between the clicks.'
      if (s.stage === 5) s.stage++
      return (s.logs.Burst =
        'LAKE   /   Repeating archive burst\n' +
        [...pulse].map((x) => (x === '.' ? 'SHORT' : 'LONG')).join('   ') +
        '\n“Martin, you signed the sheet. Is it safe to climb?”')
    case 'short':
    case 'long':
      if (s.archive) return 'Archive released.'
      if (s.stage !== 6) return 'Synchronise with a field transmission first.'
      s.knocks += id === 'short' ? '.' : '-'
      if (s.knocks === pulse) {
        s.archive = true
        return 'Latch released. Take the tape.'
      }
      if (s.knocks.length >= pulse.length) {
        s.knocks = ''
        return 'No match. Sequence cleared.'
      }
      return s.knocks.replaceAll('.', '• ').replaceAll('-', '▬ ')
    case 'hour':
    case 'minute':
      if (s.stage !== 8) return 'Clock sealed until fault playback.'
      if (id === 'hour') s.hour = ((s.hour - 1 + delta + 12) % 12) + 1
      else s.minute = (s.minute + 5 * delta + 60) % 60
      return s.hour + ' : ' + String(s.minute).padStart(2, '0')
    case 'release':
      if (!safe) return 'Hold F and click RELEASE.'
      if (s.stage !== 8 || s.hour !== 2 || s.minute !== 35) return 'Set the time of the last fault.'
      s.stage++
      s.logs.Key = 'Brass override · Route board'
      return 'A brass key drops into your hand.'
    case 'key':
      if (s.stage !== 9) return 'Needs the clock key.'
      s.key = true
      s.logs.Key = 'Installed · route board'
      return 'Trace from PINE to BASE. Bypass the outage.'
    case 'link':
      if (s.stage >= 10) return 'Rescue link active.'
      if (!s.key) return 'Insert override key.'
      if (s.path.join() !== route.join()) {
        s.path = []
        return 'No continuity. Avoid the failed span and its spur. Path cleared.'
      }
      s.stage++
      return 'Rescue line live. Someone else is on the tower.'
    case 'file':
      if (s.stage === 10 && s.armed) {
        s.armed = false
        return 'FILE CLOSED. One emergency pending. FILE CLOSED. One emergency pending.\n“Please, Six. Listen again.”'
      }
      return 'STATIC   /   You know what that would mean.'
    case 'send':
      if (s.stage !== 10 || !s.armed || s.channel !== 6) return 'Link and listen to rescue first.'
      if (!safe) return 'Safety closed. Hold F.'
      s.stage++
      return 'DISPATCH CONFIRMED   /   “Stay with us, Six.”   Door released.'
  }
  if (id.startsWith('line')) {
    if (!s.test || s.stage !== 2) return 'Fit fuse and review induction first.'
    if (s.sequence.includes(n)) s.sequence = []
    else s.sequence.push(n)
    return s.sequence.map((i) => lines[i]).join(' → ') || 'Breakers cleared.'
  }
  if (id.startsWith('node')) {
    if (!s.key || s.stage !== 9) return 'Override required.'
    if (s.path.includes(n)) s.path = []
    else s.path.push(n)
    return s.path.map((i) => towers[i]).join(' → ') || 'Path cleared.'
  }
  return 'Interlocked.  /  ' + objective(s)
}
