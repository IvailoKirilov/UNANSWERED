export const lines = ['PINE', 'LAKE', 'FIRE', 'RIDGE', 'BASE'],
  amps = [3, 5, 4, 2, 6]
export const titles = ['', 'Induction', 'Overtime', 'Dead air', 'Your replacement']
export const dates = ['22 NOV 91', '04 MAR 89', '12 OCT 90', '21 NOV 91', '23 NOV 91']
export const channels = [...'ABCDEFGH'],
  towers = ['PINE', 'LAKE', 'MILL', 'HILL', 'FIRE', 'BASE']
export const route = [0, 3, 4, 5],
  order = [3, 0, 4],
  sources = ['FIELD', 'DESK', 'CLOCK'],
  outputs = ['TAPE', 'LOCAL', 'RETURN']
export const bursts = { 4: '.--.', 2: '--..' }
export const pulse = [...bursts[4]].map((v, i) => v + bursts[2][3 - i]).join('')
const induction =
  'Elena  /  Hear the field crew here, send the clock back down the line and record my desk mic. Patch all three, then check.'
const recover =
  'Tape both field signals. Send the desk mic back down the line. Monitor time locally. Align the two traces on the scope.'
const emergency =
  'Put the field in my headphones, send my mic back and record the time. Cancel the echo. Each gold peak must fall into a green trough.'
const witness =
  'Evidence line  /  Record the crew. I need to hear my own voice. Send the time back as proof. The reference is gone. Set RATE to the number of sites on your bypass, PHASE to the number of five-minute ticks past the hour of the original call.'
const loadRule =
  'Cold start  /  Three feeds in ascending load, BASE last. 11 A total. For rescue, replace the lightest feed with FIRE and sort again.'
const splice =
  'Archive  /  Alternate individual beats starting at the failed span. Read its spur backwards. Eight beats in all.'
const futureOrder =
  'This tape runs backwards. Call the sites from the three witness slips, newest first. If you miss one, start over.'
const surveyGuide =
  'Use the editor between the radio and TV. Visit each site once, following printed map lines. Compare all three survey reports. Click two cuts to swap them, then JOIN.'
const faultGuide =
  'Join the cuts earliest first. FIELD uses the three witness slips. Subtract the recorder delay from R and both delays from W. See Echo 1 and 2.'
const crew = ['', 'I was second in the test chain.', 'I spoke before Fire.', 'Base came after me.']
const slots = [4, 2, 0, 5, 1, 3]
function edit(s, id, n) {
  const survey = s.past === 2 && s.stations.length === 3
  const fault = s.past === 4 && s.echo.length === 3
  if ((!survey && !fault) || s.joined) return objective(s)
  if (id === 'join') {
    s.picked = -1
    const a = s.cuts
    if (survey) {
      for (let i = 1; i < 6; i++)
        if (
          !edges.some(([x, y]) => (x === a[i - 1] && y === a[i]) || (y === a[i - 1] && x === a[i]))
        )
          return (
            'Broken line between ' +
            towers[a[i - 1]] +
            ' and ' +
            towers[a[i]] +
            '. Inspect the map.'
          )
      if (a[1] !== 0 || a.indexOf(2) > a.indexOf(4) || a.indexOf(5) < a.indexOf(4))
        return 'The line carries, but the order contradicts the survey crews. Read all three reports.'
    } else if (a.join() !== '1,2,3,4,5,0')
      return 'Time runs backwards across a join. Use the field clock throughout. Check the two delays.'
    s.joined = true
    return survey
      ? (s.logs['Survey master'] =
          'HILL → PINE → LAKE → MILL → FIRE → BASE. A blank where the inspection should be. Which site touches all three witnesses? Mark it on the map.')
      : (s.logs['Fault master'] =
          'The first cut is Elena. The last is a crew already on its way. Someone recalled them. Unwind the eight archive beats, last first.')
  }
  if (s.picked === -1) {
    s.picked = n
    return towers[n] + ' lifted. Select another cut to swap or click again to put back.'
  }
  const i = s.cuts.indexOf(s.picked),
    j = s.cuts.indexOf(n)
  ;[s.cuts[i], s.cuts[j]] = [s.cuts[j], s.cuts[i]]
  s.picked = -1
  return s.cuts.map((i) => towers[i]).join(' → ')
}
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
export function newGame() {
  return {
    cuts: [...slots],
    picked: -1,
    joined: false,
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
    catch: false,
    patch: [-1, -1, -1],
    plug: -1,
    checked: false,
    freq: 1,
    phase: 0,
    aligned: false,
    stations: [],
    halves: [],
    boss: false,
    reel: false,
    future: false,
    slips: [],
    echo: [],
    boost: false,
    denials: 0,
    logs: {
      Appointment:
        'Relay 06 · First shift\n“Martin Vale resigned of his own accord. All incidents closed.” His coat is still on the hook beside the door.',
    },
  }
}
export function tape(s) {
  return { 1: 1, 4: 2, 7: 3 }[s.stage] || (s.stage === 8 && s.reel && !s.future ? 4 : 0)
}
export function targetWave(s) {
  return s.past === 1 ? [3, 3] : s.past === 3 ? [2, 6] : s.stage === 10 ? [4, 2] : [5, 5]
}
function resetRack(s) {
  Object.assign(s, {
    patch: [-1, -1, -1],
    plug: -1,
    checked: false,
    aligned: false,
    freq: 1,
    phase: 0,
  })
}
function finish(s, title, note) {
  s.logs[title] = note
  if (s.past !== 4) s.stage++
  else s.future = true
  s.past = s.channel = 0
  s.picked = -1
  s.cuts = [...slots]
  s.joined = false
  resetRack(s)
  return note
}
export function objective(s, hint = false) {
  const show = (goal, help) => (hint ? help : goal)
  const setup = (note) =>
    !s.checked
      ? show(
          'Connect the patch bay',
          note + ' Click a left socket then its destination on the right.',
        )
      : show(
          s.past === 3
            ? 'Cancel the echo'
            : s.stage === 10
              ? 'Rebuild the lost reference'
              : 'Synchronise the scope',
          s.past === 3
            ? 'Match RATE first. Turn PHASE until one trace mirrors the other across the centre line. Press LOCK.'
            : s.stage === 10
              ? witness
              : 'Wheel or click RATE to match the number of cycles. Use PHASE to line up the crests. Press LOCK.',
        )
  if (s.past === 1) {
    if (!s.logs.Training)
      return show('Martin  /  Find the induction card', 'Read the paper at the left of the desk.')
    if (!s.trained)
      return show('Martin  /  Call Elena', 'Tune one below H at the radio. Click LISTEN.')
    if (!s.aligned) return setup(induction)
    return show(
      'Martin  /  Test the west rack',
      'Hold F while clicking TEST across from the patch bay.',
    )
  }
  if (s.past === 2) {
    if (!s.memo) return show('Martin  /  Read the order', 'Check the desk under the lamp.')
    if (s.stations.length < 3)
      return show(
        'Poll the three survey crews  ·  ' + s.stations.length + '/3',
        'Read the directory. Listen to Pine, Mill and Fire using the wheel and LISTEN.',
      )
    if (!s.joined) return show('Assemble the survey on the desk editor', surveyGuide)
    return s.span
      ? show('Martin  /  Certify the site', 'Press SIGN on the route board.')
      : show(
          'Identify the unheard station',
          'Which single node has direct lines to all three witnesses on the route board? Select it.',
        )
  }
  if (s.past === 3) {
    if (s.buried) return show('Martin  /  Hide the key', 'Examine the stopped clock.')
    if (!s.logs.Crosstalk)
      return show(
        'Martin  /  Find the failed span',
        'Listen on the frequency you certified. Check the directory.',
      )
    if (!s.aligned) return setup(emergency)
    if (!s.heard)
      return show('Recover Elena’s voice', 'Return to the radio and listen to Lake again.')
    if (!s.boss) return show('Martin  /  Call headquarters', 'Listen on Base for instructions.')
    return show(
      'Martin  /  Reconstruct the filing',
      'Go back to Lake. Martin filed the call as STATIC.',
    )
  }
  if (s.past === 4) {
    if (s.slips.length < 3)
      return show(
        'Find the witness slips  ·  ' + s.slips.length + '/3',
        'Search the coat, the desk paper and the metal toolbox on the shelves.',
      )
    if (s.echo.length < 3)
      return show(
        'Rewind the witnesses  ·  ' + s.echo.length + '/3',
        futureOrder + ' Check the directory.',
      )
    if (!s.joined) return show('Restore the timeline on the desk editor', faultGuide)
    return show(
      'Undo the archive',
      'On the pulse machine enter your eight accepted beats in reverse order. See Archive master in the log.',
    )
  }
  switch (s.stage) {
    case 0:
      return s.catch
        ? show(
            'Search the desk drawer',
            'Look down under the desk lamp. Open the drawer and take the tape.',
          )
        : show('Find Martin’s drawer key', 'Check the coat hanging beside the door.')
    case 1:
    case 4:
    case 7:
      return show('Play VHS 0' + tape(s), 'Click the television on the right of the desk.')
    case 2:
      return !s.fuse
        ? show(
            'Find a ceramic fuse',
            'Open the tall green supply locker near the exit. Look at its top shelf.',
          )
        : show(
            'Cold start the bus',
            'Fit the fuse on the west rack. ' + loadRule + ' Hold F and click TEST.',
          )
    case 3:
      return show('Collect the supply tape', 'Look below the fuse shelf in the green locker.')
    case 5:
      return !s.aligned
        ? setup(recover)
        : show(
            'Recover both field bursts  ·  ' + s.halves.length + '/2',
            'Listen to Lake and its spur Mill. Check the directory above the desk.',
          )
    case 6:
      return s.archive
        ? show('Take the exposed tape', 'Click the cassette inside the pulse archive.')
        : show(
            'Splice the field bursts',
            splice + ' Use SHORT and LONG at the low cabinet by the exit.',
          )
    case 8:
      if (!s.reel)
        return show(
          'Find the missing recording',
          'Check the metal toolbox on the shelf by the locker.',
        )
      if (!s.future) return show('Play the impossible tape', 'Click the television.')
      return show(
        'Recover the clock key',
        'Subtract both delays from Martin’s stopped clock. Adjust the two dials, hold F and click RELEASE.',
      )
    case 9:
      return show(
        'Route around the outage',
        'Insert the brass key at the map. Visit connected sites from Pine to Base, avoiding Lake and Mill. Click LINK.',
      )
    case 10:
      if (!s.boost)
        return show(
          'Switch to rescue power',
          loadRule + ' Click a raised switch to clear the old feeds. F + TEST.',
        )
      if (!s.aligned) return setup(witness)
      return s.armed
        ? show('Answer the crew', 'Stay on G. Hold F and hold SEND for two seconds.')
        : show('Monitor rescue', 'Check the induction log for rescue. Listen there.')
    default:
      return show('Leave the station', 'Click the steel exit door.')
  }
}
function rack(s, id, n, delta) {
  const mode =
    s.past === 1 && s.trained
      ? 0
      : s.past === 3 && s.logs.Crosstalk
        ? 2
        : !s.past && s.stage === 5
          ? 1
          : !s.past && s.stage === 10 && s.boost
            ? 3
            : -1
  if (mode < 0) return 'No reference signal.  /  ' + objective(s)
  if (s.aligned) return 'Carrier locked.  /  ' + objective(s)
  if (id === 'freq' || id === 'phase' || id === 'lock') {
    if (!s.checked) return 'Connect and check the patch bay first.'
    if (id === 'freq') s.freq = 1 + ((s.freq - 1 + delta + 6) % 6)
    if (id === 'phase') s.phase = (s.phase + delta + 8) % 8
    if (id !== 'lock') return 'RATE  ' + s.freq + '     PHASE  ' + s.phase + ' / 8'
    const [f, p] = targetWave(s)
    if (mode === 3 && (s.freq !== f || s.phase !== p))
      return 'Dispatch rejected. Check the bypass and the call time in your log.'
    if (s.freq !== f) return 'Drift. Match the number of cycles first.'
    if (s.phase !== p && mode === 2) return 'The echo persists. Gold peaks belong in green troughs.'
    if (s.phase !== p) return 'Rate stable. Align the crests with PHASE.'
    s.aligned = true
    return 'Carrier locked.  /  ' + objective(s)
  }
  if (s.checked) return 'Circuit verified. Match the traces on the scope.'
  if (id.startsWith('src')) {
    s.plug = n
    return sources[n] + '   →   select an output'
  }
  if (id.startsWith('out')) {
    if (s.plug === -1) return 'Choose a source on the left first.'
    const from = s.plug,
      old = s.patch.indexOf(n)
    if (old !== -1) s.patch[old] = -1
    s.patch[from] = n
    s.plug = -1
    return sources[from] + '   →   ' + outputs[n]
  }
  if (s.patch.includes(-1)) return 'All three sources need a destination.'
  if (s.patch.join() !== ['1,0,2', '0,2,1', '1,2,0', '0,1,2'][mode])
    return [induction, recover, emergency, witness][mode]
  s.checked = true
  s.plug = -1
  if (mode === 2)
    return 'Continuity confirmed. Cancel the echo on the scope. Mirror the green trace.'
  if (mode === 3) return witness
  return 'Continuity confirmed. Match the gold trace to green at the scope.'
}
export function act(s, id, { safe = false, delta = 1 } = {}) {
  const n = Number(id.slice(-1)),
    ch = s.channel
  const log = (k, v) => (s.logs[k] = v)
  if (id === 'door')
    return s.stage === 11
      ? 'ESCAPED'
      : s.past === 4
        ? 'Someone is turning the handle at exactly the same speed as I am.'
        : 'LOCKDOWN   /   One emergency still pending.'
  if (id.startsWith('cut') || id === 'join') return edit(s, id, n)
  if (id === 'directory')
    return log(
      'Directory',
      'PINE B   /   LAKE E   /   MILL C   /   HILL H   /   FIRE D   /   BASE A',
    )
  if (id === 'tune') {
    s.channel = (ch + delta + 8) % 8
    return 'Channel ' + channels[s.channel]
  }
  if (/^(src|out|check|freq|phase|lock$)/.test(id)) return rack(s, id, n, delta)
  if (s.past === 1) {
    if (id === 'paper')
      return log(
        'Training',
        'Elena pencilled a note. “Rescue is one below Hill. Find me there before you touch the lines.”',
      )
    if (id === 'listen') {
      if (ch !== 6) return 'Training circuit only. Check the desk sheet and directory.'
      s.trained = true
      s.logs.Training ||= 'Rescue · G'
      return log('Headset', induction)
    }
    if (id === 'test' && s.aligned) {
      if (!safe) return 'Hold F while clicking TEST.'
      log('Bus card', loadRule)
      return finish(
        s,
        'I · Induction',
        'Rescue G. Elena waited while I ran it twice. “You can always ask them to repeat. Silence is the only thing you can’t take back.”\n' +
          loadRule,
      )
    }
  }
  if (s.past === 2) {
    if (id === 'paper') {
      s.memo = true
      return log(
        'Order',
        'One site went silent. Poll Pine, Mill and Fire for direct neighbours. Mark the common loss and sign it off. No mileage authorised. Refuse and I give your shifts to Dan.',
      )
    }
    if (id === 'listen' && s.memo) {
      if (![1, 2, 3].includes(ch)) return 'No survey crew here. Check the order.'
      if (!s.stations.includes(ch)) s.stations.push(ch)
      if (s.stations.length === 3) s.logs['Editor manual'] = surveyGuide
      const site = ['', 'Pine', 'Mill', 'Fire'][ch]
      return log(
        'Survey · ' + site,
        site +
          '  /  “The dead station is one wire away. ' +
          crew[ch] +
          '”' +
          (s.stations.length === 3 ? '\n' + surveyGuide : ''),
      )
    }
    if (id.startsWith('node') && s.joined) {
      s.span = n === 1
      return s.span
        ? 'LAKE  /  Site visit missing. SIGN anyway?'
        : 'That site does not touch all three witnesses.'
    }
    if (id === 'link' && s.span) {
      log('Field wiring', recover)
      log('Archive card', splice)
      return finish(
        s,
        'II · Carbon copy',
        'I certified LAKE from this desk. MILL is its spur. One signature buys me Sundays with my boy. I’ll check it tomorrow.\n' +
          recover,
      )
    }
  }
  if (s.past === 3) {
    if (id === 'listen') {
      if (ch === 0 && s.heard) {
        s.boss = true
        return log(
          'Supervisor',
          '“They’ll look at your signature first, Martin. Go back on her channel. Mark it static. I’ll call the county myself.”',
        )
      }
      if (ch !== 4) return 'Rain. A receiver lifting at the other end.'
      if (!s.aligned) return log('Crosstalk', 'Two voices, half a second apart. ' + emergency)
      s.heard = true
      return log(
        'Open line',
        '“Martin, the anchors tore out. I can’t get back to the ladder. Send a crew.”  /  Base is calling on the other line.',
      )
    }
    if (id === 'file' && s.boss && ch === 4) {
      s.buried = true
      return log(
        'Closed',
        '“I can hear you breathing.”  /  Filed as static. The clock stops. I need somewhere to hide the key.',
      )
    }
    if (id === 'clock' && s.buried)
      return finish(
        s,
        'III · Dead air',
        '02:35 on the relay clock. The key locks to the actual call time. I put the last tape under the tools. Who’s still filming me?',
      )
  }
  if (s.past === 4) {
    const slip = {
      coat: [
        'Pocket',
        '02:19 · FIRE  /  “There’s a second man in the booth. He moves when you do.”',
      ],
      paper: ['Carbon', '02:31 · PINE  /  “We already sent a crew. Why did you call them back?”'],
      toolbox: [
        'Receipt',
        '02:12 · MILL  /  “Your replacement is on the other end. He’s wearing your coat.”',
      ],
    }[id]
    if (slip) {
      if (!s.slips.includes(id)) s.slips.push(id)
      return log('IV · ' + slip[0], slip[1])
    }
    if (id === 'listen' && s.slips.length === 3) {
      if (s.echo.length === 3) return objective(s, true)
      if (ch !== [1, 3, 2][s.echo.length]) {
        s.echo = []
        return 'The voices fall out of step. Start again from the latest slip.'
      }
      s.echo.push(ch)
      if (s.echo.length === 3) s.logs['Clock correction'] = faultGuide
      return log(
        'Echo ' + s.echo.length,
        [
          '',
          'My voice. “The recorder runs ten minutes ahead of the field.”',
          'My voice again. “The wall clock runs fifteen minutes ahead of the recorder.”',
          'My voice, tomorrow. “You cut me out.” ' + faultGuide,
        ][s.echo.length],
      )
    }
  }
  if (id === 'short' || id === 'long') {
    const undo = s.past === 4 && s.joined
    if (!undo && (s.past || s.stage !== 6 || s.archive)) return objective(s)
    s.knocks += id === 'short' ? '.' : '-'
    if (s.knocks.length < 8) return marks(s.knocks)
    const entered = s.knocks
    s.knocks = ''
    if (entered !== (undo ? [...pulse].reverse().join('') : pulse))
      return 'Mismatch. All eight cleared.'
    if (undo)
      return finish(
        s,
        'IV · Return',
        'I watch myself lock the door from outside. A voice gives the delay corrections. “The recorder runs ten minutes ahead of the call. The wall clock runs fifteen ahead of the recorder.”',
      )
    s.archive = true
    return log('Archive master', marks(pulse) + '   /   Latch released. Take the tape.')
  }
  if (s.past) return objective(s, true)
  if (id === 'coat') {
    s.catch = true
    return log('Pocket note', 'A desk key and a bus ticket for two. “Dad, please come this time.”')
  }
  if (id === 'paper')
    return log(
      'Duty',
      'Fuses in supply. Bus across from route map. Patch and scope flank the map. Pulse archive by exit. Clock stores the override. I opens your field log.',
    )
  if (id === 'toolbox') {
    if (s.stage !== 8 || s.reel) return 'The spanners are arranged in pairs. Each stamped M. VALE.'
    s.reel = true
    return log('VHS 4', 'Under the lining. Tomorrow’s date, in my handwriting.')
  }
  if (id === 'drawer') {
    if (!s.catch) return 'Locked. Check Martin’s coat.'
    s.drawer = !s.drawer
    return s.drawer
      ? s.stage
        ? 'HELP scratched into the wood.'
        : 'A cassette under the desk.'
      : 'Drawer closed.'
  }
  if (id === 'locker') {
    s.cabinet = !s.cabinet
    return 'SUPPLY   /   Emergency stock'
  }
  if (id === 'fuse' && s.cabinet) {
    s.fuse = true
    return log('Fuse', 'Ceramic bridge · Fits the emergency bus.')
  }
  if (
    id.startsWith('vhs') &&
    s.stage === [0, 3, 6][n - 1] &&
    [s.drawer, s.cabinet, s.archive][n - 1]
  ) {
    s.stage++
    return log('VHS ' + n, 'Taken  /  VHS ' + n + ' · ' + titles[n] + ' · ' + dates[n])
  }
  if (id === 'tv') {
    if (!tape(s)) return 'No unplayed tape.'
    s.past = tape(s)
    s.channel = 0
    resetRack(s)
    if (s.past === 4) log('Rewind', futureOrder)
    return [
      '',
      'First day. Elena left a training sheet on the desk.',
      'Second double shift. There’s an order on my desk.',
      'That voice on the line I certified.',
      '23 NOV 91  /  I haven’t worked this shift yet. Three witness slips. One in my pocket, one on my desk, one under the tools.',
    ][s.past]
  }
  if (id === 'socket') {
    if (!s.fuse) return 'Empty socket. Find a spare in supply.'
    s.test = true
    return log('Fuse', 'Installed · emergency bus')
  }
  if (id.startsWith('line') || id === 'test') {
    if (!s.test) return 'Fit a ceramic fuse first.'
    const rescue = s.stage === 10 && !s.boost
    if (!rescue && s.stage !== 2)
      return s.stage >= 3 ? 'Emergency bus online.' : 'Complete induction first.'
    if (id !== 'test') {
      if (s.sequence.includes(n)) s.sequence = []
      else s.sequence.push(n)
      return s.sequence.map((i) => lines[i]).join(' → ') || 'Breakers cleared.'
    }
    if (!safe) return 'Hold F and click TEST.'
    if (s.sequence.join() !== (rescue ? '0,2,4' : order.join())) {
      s.sequence = []
      return 'Breakers tripped. ' + loadRule
    }
    if (rescue) {
      s.boost = true
      return log('Witness line', witness)
    }
    s.stage++
    return 'BUS ONLINE   /   Supply tape released.'
  }
  if (id === 'listen') {
    if (s.stage === 10 && s.aligned && ch === 6) {
      s.armed = true
      return log(
        'Live call',
        '“Six? We found her harness. The span is moving. Get us out.”\nSUPERVISOR  /  “File it as interference. Your review is Monday.”',
      )
    }
    if (s.stage === 5 && !s.aligned) return recover
    if (bursts[ch] && s.stage >= 5) {
      if (!s.halves.includes(ch)) s.halves.push(ch)
      if (s.halves.length === 2 && s.stage === 5) s.stage++
      return log(
        ch === 4 ? 'Lake burst' : 'Mill burst',
        (ch === 4 ? 'LAKE' : 'MILL') + '   /   ' + marks(bursts[ch]) + '\n' + splice,
      )
    }
    return 'Rain. A breath between the clicks.  /  ' + objective(s)
  }
  if (id === 'hour' || id === 'minute' || id === 'release') {
    if (!s.future || s.stage !== 8) return 'Lock requires the full fault recording.'
    if (id === 'hour') s.hour = 1 + ((s.hour - 1 + delta + 12) % 12)
    if (id === 'minute') s.minute = (s.minute + delta * 5 + 60) % 60
    if (id !== 'release') return s.hour + ' : ' + String(s.minute).padStart(2, '0')
    if (!safe) return 'Hold F and click RELEASE.'
    if (s.hour !== 2 || s.minute !== 10) return 'No fault then. Compare the last two tapes.'
    s.stage++
    return log('Key', 'Brass override · Route board')
  }
  if (id === 'key' && s.stage === 9) {
    s.key = true
    return log('Key', 'Installed · Trace from PINE to BASE. Bypass the outage.')
  }
  if (id.startsWith('node') && s.key && s.stage === 9) {
    if (s.path.includes(n)) s.path = []
    else s.path.push(n)
    return s.path.map((i) => towers[i]).join(' → ') || 'Path cleared.'
  }
  if (id === 'link' && s.key && s.stage === 9) {
    if (s.path.join() !== route.join()) {
      s.path = []
      return 'No continuity. Avoid the failed span and its spur. Path cleared.'
    }
    s.stage++
    log('Bypass', s.path.map((i) => towers[i]).join(' → '))
    return 'Two people on the tower. Switch the bus to rescue power.'
  }
  if (id === 'file' && s.armed && s.stage === 10) {
    s.armed = false
    s.denials++
    return log(
      'Denial ' + Math.min(3, s.denials),
      'CLOSED BY M. VALE  /  That isn’t my name. “Please, Six. Listen again.”',
    )
  }
  if (id === 'send' && s.stage === 10 && s.armed && ch === 6 && safe) {
    s.stage++
    return 'DISPATCH CONFIRMED  /  “Stay with us, Six.” Door released.'
  }
  return objective(s)
}
function marks(seq) {
  return [...seq].map((v) => (v === '.' ? '•' : '▬')).join('   ')
}
