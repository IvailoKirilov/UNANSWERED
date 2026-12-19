export const lines = ['PINE', 'LAKE', 'FIRE', 'RIDGE', 'BASE'],
  amps = [3, 5, 4, 2, 6]
export const titles = ['', 'Another Night', 'Just Sign It', 'Unanswered']
export const dates = ['17 NOV 89', '22 AUG 89', '26 OCT 89', '10 NOV 89']
export const channels = [...'ABCDEFGH'],
  towers = ['PINE', 'LAKE', 'MILL', 'HILL', 'FIRE', 'BASE']
export const route = [0, 3, 4, 5],
  order = [3, 0, 4],
  sources = ['FIELD', 'DESK', 'CLOCK'],
  outputs = ['TAPE', 'LOCAL', 'RETURN']
export const bursts = { 4: '.--.', 2: '--..' }
export const pulse = [...bursts[4]].map((v, i) => v + bursts[2][3 - i]).join('')
export const surveyOrder = [3,0,1,2,4,5]
const missing = [1,2,3] // Lake, Mill and Hill were cut out of the signed record.
export const restoredPulse = [...pulse].reverse().map((beat, i) =>
  missing.includes(surveyOrder[i]) ? (beat === '.' ? '-' : '.') : beat
).join('')
const induction =
  'Elena  /  Hear the field crew here, send the clock back down the line and record my desk mic. Patch all three, then check.'
const recover =
  'Record the field. Send the desk mic back down the line. Keep the remaining signal in my headphones.'
const emergency =
  'Put the field in my headphones, send my mic back and record the time. Cancel the echo. Each gold peak must fall into a green trough.'
const witness =
  'Emergency recording  /  Keep the clock connection from Headset. Swap the other two destinations from August. The Phase monitor reference is dead. Use Elena’s calibration note.'
const loadRule =
  'Cold start  /  Three feeds in ascending load, BASE last. The fuse stamp gives the total. For rescue, replace the lightest feed with FIRE and sort again.'
const splice =
  'Archive  /  Alternate individual beats starting at the failed span. Read its spur backwards. Eight beats in all.'
const futureOrder = 'Viktor left three field slips in his coat, under the desk lamp and in the red field kit. Poll their relays in reverse time order to rewind the buffer. A wrong call resets the sequence.'
const surveyGuide =
  'Use the Tape editor between the radio and TV. Visit each site once, following the lines on the Route board. Compare all three survey reports. Click two cuts to swap them, then JOIN.'
const faultGuide =
  'Join the cuts earliest first. FIELD uses the three witness slips. Watch for midnight. R is the recorder, W the wall clock. Both run ahead. Use Echo 1 and Echo 2 to convert every stamp to FIELD time.'
const crew = ['', 'I was second in the test chain.', 'I spoke before Fire.', 'Base came after me.']
const relayLesson = 'Elena  /  “Light all six on the route board. A press flips that lamp AND every lamp one wire away. Two flips cancel. LINK proves continuity. The key socket resets.”'
const quarantine = 'Operator’s rule  /  Cut the certified span and its spur out of service. Leave all four healthy lamps on. The route board still works like Elena’s drill. Press LINK.'
const redaction = 'SUPERVISOR / Take out the distress call, the independent witness and the time signal. Leave the routine traffic. Three cuts, Viktor. Then file the office copy.'
const inquiry = 'Evidence chain / On the Tape editor attach three voices in order. The technician who called for help, the supervisor who delayed dispatch, the operator who closed the line. JOIN seals the original.'
const unwind = 'Read Archive master backwards. On the reversed strip flip short and long at the positions the three Offcuts occupied in Survey master. Count from one. The last two beats stay as reversed.'
export const timeLabels = ['FIELD', 'W 00:12', 'FIELD', 'R 23:59', 'FIELD', 'W 00:18']
const slots = [4, 2, 0, 5, 1, 3]
// The same physical contacts have three jobs: training, isolation and routing.
export function lampMode(s) {
  if (s.past === 1 && s.aligned && !s.proved) return 'PROVE'
  if (!s.past && s.stage === 5 && s.originals && !s.isolated) return 'ISOLATE'
  return ''
}
export function litSite(s, i) {
  if (lampMode(s)) return s.lamps[i]
  if (s.past === 2) return i === 1 && s.span
  if (s.past === 1) return s.proved
  return s.path.includes(i)
}
function testLine(s, id, n, mode) {
  const prove = mode === 'PROVE'
  if (id === 'key') {
    s.lamps.fill(!prove)
    return 'Bank reset. ' + (prove ? 'All lamps dark.' : 'All lamps lit.')
  }
  if (id.startsWith('node')) {
    // One hop only. Touching a relay twice undoes the change.
    s.lamps[n] = !s.lamps[n]
    for (const [a,b] of edges) {
      if (a === n) s.lamps[b] = !s.lamps[b]
      if (b === n) s.lamps[a] = !s.lamps[a]
    }
    return 'Lit   /   ' + (towers.filter((_, i) => s.lamps[i]).join(' · ') || 'none')
  }
  const ok = s.lamps.every((on,i) => on === (prove || route.includes(i)))
  if (!ok) return prove ? 'Open circuit. Every lamp must burn. RESET clears the bank.'
    : 'Unsafe. Only the certified span and its spur must be dark. RESET restores all six.'
  if (prove) {
    s.proved = true
    return record(s, 'Elena’s relay test', 'Each contact flips itself and every direct neighbour. Two flips cancel. RESET restores the starting bank. LINK checks it.\n“Now try the safety on the Emergency bus.”')
  }
  s.isolated = true
  return record(s, 'Isolation', 'LAKE and MILL off the live network. Their last signals are on the field pair. See Field wiring.')
}

const clips = [
  'Viktor / “Four to control. Classifying as equipment noise. Closing the line.”',
  'Elena / “I can’t get the door open. Please send someone.”',
  'Mill watch / “I heard the woman on Six. She gave you her location twice.”',
  'Time service / “Two minutes since the emergency line opened.”',
  'Weather desk / “Heavy rain. Lightning west of the valley.”',
  'Supervisor / “Hold dispatch until you have a second reading.”',
]
export function evidenceMode(s) {
  if (s.past === 3 && s.loss && !s.excised) return 'CUT'
  if (s.stage === 8 && s.recovered && !s.sealed) return 'PROOF'
  return ''
}
function evidence(s, id, n, mode) {
  const cut = mode === 'CUT'
  if (id === 'join') {
    if (s.marked.length !== 3) return 'Select three voices. Touch a marked cut again to remove it.'
    if (cut ? !missing.every(i => s.marked.includes(i)) : s.marked.join() !== '1,5,0')
      return cut ? 'Rejected. Read the supervisor’s order. Which three cuts prove a call came in?'
        : 'Chain incomplete. Follow the three roles on the Inquiry form, in order.'
    s.marked = []
    if (cut) {
      s.excised = true
      return record(s,'Offcuts','LAKE, MILL, HILL. I cut her voice, the witness and the time signal. I left the original tracks on the reverse side of the archive strip. I told myself that counted for something.\nAt the terminal, FILE the office copy.')
    }
    s.sealed = true
    return record(s,'Original','Call received at 23:47. No dispatch. A false inspection and a false closure. My own ID is on the form now. VERIFY the original at the terminal.')
  }
  const j = s.marked.indexOf(n)
  if (j >= 0) s.marked.splice(j,1)
  else if (s.marked.length < 3) s.marked.push(n)
  else return 'Three marked. Touch one again to remove it.'
  record(s, 'Audio · ' + towers[n], clips[n])
  return (j < 0 ? 'Marked ' + s.marked.length : 'Removed') + '   /   ' + clips[n]
}

function edit(s, id, n) {
  const mode = evidenceMode(s)
  if (mode) return evidence(s,id,n,mode)
  if (s.sealed) return 'Original sealed. See the terminal.'
  const survey = s.past === 2 && s.stations.length === 3
  const fault = timeline(s) && s.echo.length === 3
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
            '. Inspect the Route board.'
          )
      if (a[1] !== 0 || a.indexOf(2) > a.indexOf(4) || a.indexOf(5) < a.indexOf(4))
        return 'The line carries, but the order contradicts the survey crews. Read all three reports.'
    } else if (a.join() !== '1,2,3,4,5,0')
      return 'Time runs backwards across a join. Use the field clock throughout. Check the clock offsets in Echo 1 and Echo 2.'
    s.joined = true
    return survey
      ? record(s, 'Survey master',
          'HILL → PINE → LAKE → MILL → FIRE → BASE. A blank where the inspection should be. Which site touches all three witnesses? Mark it on the Route board.')
      : record(s, 'Fault master',
          'First cut: Elena. Last cut: Viktor closes the line. Use the pulse cabinet to retrieve the offcuts.\n' + unwind)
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
export function timeline(s) {
  return !s.past && s.stage === 8 && !s.recovered
}
export function newGame() {
  return {
    cuts: [...slots],
    picked: -1,
    joined: false,
    lamps: Array(6).fill(false),
    proved: false,
    isolated: false,
    marked: [],
    excised: false,
    sealed: false,
    past: 0,
    stage: 0,
    drawer: false,
    cabinet: false,
    archive: false,
    fuse: false,
    key: false,
    test: false,
    trained: false, incoming: false,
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
    slips: [], echo: [], boost: false, denials: 0,
    power: false, checkedIn: false, briefed: false, restored: false, signal: false,
    locked: false, warned: false, pressure: false, originals: false,
    signature: false, loss: false, recovered: false, report: false,
    called: false, ending: '', purge: false, forwarded: false,
    logEra: { Appointment: 0 },
    logs: { Appointment: 'Station 04 · 17 November 1989. Operator 417. First night. Read the letter under the lamp and sign on.' },
  }
}
// Store the original era so opening the log on another tape cannot redate the evidence.
function record(s, title, text) {
  s.logEra[title] = s.past
  s.logs[title] = text
  return text
}

export function radioDisplay(s) {
  if (s.ending) return s.ending === 'Answered' ? '23:48' : 'LINE CLEAR'
  if (s.forwarded) return 'ELENA / RX'
  if (s.incoming && s.channel === 6) return "G / REPLY"
  if (s.past === 3 && s.buried) return 'FAULT'
  return 'CH ' + channels[s.channel] + ' / ' + (timeline(s) ? 'REW' : s.armed ? 'LIVE' : 'SCAN')
}
export function tape(s) {
  return { 1: 1, 4: 2, 7: 3 }[s.stage] || 0
}
export function targetWave(s) {
  return s.past === 1 ? [3, 3] : s.past === 3 ? [2, 6] : s.stage >= 10 ? [s.path.length, s.minute % 10] : [5, 5]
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
  record(s, title, note)
  s.stage++
  s.past = s.channel = 0
  s.picked = -1
  s.cuts = [...slots]
  s.joined = false
  resetRack(s)
  return note
}
// The HUD and field log use the same station and task. Locations describe the
// controls, not the channel, contact pattern or evidence the player should pick.
export const workstations = {
  terminal: ['Duty terminal', 'Face the window. The green terminal and black telephone are on the wall just left of the desk lamp.'],
  arrival: ['Exit wall', 'Check the belongings near the exit. Read Handover in the log.'],
  drawer: ['Desk drawers', 'Both banks of drawers are under the window desk. Look for a nameplate.'],
  paper: ['Desk lamp', 'The loose sheet lies under the lamp at the left end of the window desk.'],
  radio: ['Radio', 'The radio is beside the microphone. The channel index hangs above it.'],
  tv: ['VHS deck', 'The VHS deck is under the TV on the right of the window desk.'],
  editor: ['Tape editor', 'The small two-reel machine sits between the microphone and the TV.'],
  patch: ['Patch bay', 'Face the window and turn right. The six sockets are to the right of the Route board.'],
  scope: ['Phase monitor', 'Face the window and turn right. The trace screen is to the left of the Route board.'],
  map: ['Route board', 'Face the window and turn right. The six-site map sits between the Phase monitor and Patch bay.'],
  clock: ['Relay clock', 'Face the window and turn left. Find the round clock near the desk.'],
  bus: ['Emergency bus', 'Face the window and turn left. Find the five breakers between the clock and the shelves.'],
  tools: ['Tool shelves', 'The shelving stands between the Emergency bus and the green Supply locker.'],
  locker: ['Supply locker', 'Face the exit. The tall green locker is to the right of the coat.'],
  archive: ['Pulse archive', 'Face the exit. Look to its left for the low cabinet with SHORT and LONG buttons.'],
  slips: ['Witness slips', 'Read Rewind in your log. Compare the slips from the night of the incident.'],
  door: ['Exit', 'The steel door is opposite the window.'],
}
export function objective(s, hint = false) {
  const duty = currentDuty(s)
  return hint ? duty.help : duty.goal
}
export function currentDuty(s) {
  const show = (id, goal, help) => ({ id, goal, help })
  const setup = (note) =>
    !s.checked
      ? show(
          'patch', 'Wire the three sources and press CHECK',
          note + ' Click a left socket then its destination on the right.',
        )
      : show(
          'scope', s.past === 3
            ? 'Cancel the echo'
            : s.stage === 10
              ? 'Rebuild the lost reference'
              : 'Synchronise the traces and press LOCK',
          s.past === 3
            ? 'Match RATE first. Turn PHASE until one trace mirrors the other across the centre line. Press LOCK.'
            : s.stage === 10
              ? witness
              : 'Wheel or click RATE to match the number of cycles. Use PHASE to line up the crests. Press LOCK.',
        )
  if (s.past === 1) {
    if (!s.logs.Training)
      return show('paper', 'Read the training sheet', 'Read the paper at the left of the desk.')
    if (s.incoming) return show('radio','Reply to Elena with SEND','Return to the August test channel and press SEND once.')
    if (!s.trained)
      return show('radio', 'Call Elena on the radio', 'Find Hill on the channel index above the radio. Compare it with Training, then press LISTEN.')
    if (!s.aligned) return setup(induction)
    if (!s.proved) return show('map', 'Light all six lamps and press LINK', relayLesson)
    return show(
      'bus', 'Run the safety test with F + TEST',
      'Hold F while clicking TEST on the five-breaker Emergency bus.',
    )
  }
  if (s.past === 2) {
    if (!s.memo) return show('paper', 'Read the duty order', 'Check the desk under the lamp.')
    if (s.incoming) return show('radio','Give Elena your word · SEND','Use SEND on the August test channel.')
    if (!s.warned) return show('radio','Take Elena’s maintenance call','Check the duty order. Listen on her August test channel.')
    if (!s.pressure) return phoneDuty()
    if (s.stations.length < 3)
      return show(
        'radio', 'Poll the three survey crews  ·  ' + s.stations.length + '/3',
        'Count the lines at each station. Use Order, the route board and the channel index above the radio together.',
      )
    if (!s.joined) return show('editor', 'Assemble the survey reel', surveyGuide)
    return s.span
      ? show('map', 'Certify the site with SIGN', 'Press SIGN on the route board.')
      : show(
          'map', 'Select the site the three crews have in common',
          'Which single node has direct lines to all three witnesses on the route board? Select it.',
        )
  }
  if (s.past === 3) {
    if (!s.logs.Crosstalk) return show('radio','Listen on the certified line','Compare Carbon copy and Directory. Tune the radio to the certified site.')
    if (!s.aligned) return setup(emergency)
    if (!s.heard) return show('radio','Recover Elena’s voice','Listen to the certified line again.')
    if (!s.signature) return show('terminal','VERIFY the inspection','Check who signed the clearance on file.')
    if (!s.boss) return phoneDuty()
    if (!s.buried) return show('radio','Reconstruct Viktor’s decision','Go back to the certified channel. Viktor reported a FAULT instead of sending assistance.')
    if (!s.loss) return show('terminal','Read the late bulletin with VERIFY','Return to the report screen after the line goes quiet.')
    if (!s.excised) return show('editor','Make the office copy', redaction)
    return show('terminal','FILE the amended report','Press FILE on the terminal to sign the false closure.')
  }
  switch (s.stage) {
    case 0:
      if (!s.briefed) return show('paper','Read the welcome letter','Check the loose sheet under the lamp.')
      if (!s.power) return show('bus','Test the mains','Hold F and click TEST. The auxiliary circuit can wait.')
      if (!s.checkedIn) return show('radio','Check in with Base','Check the index over the radio, tune to Base and LISTEN.')
      if (!s.logs.Handover) return show('terminal','VERIFY the last report','Go to the terminal on the wall left of the window and press VERIFY.')
      return s.catch ? show('drawer',s.drawer ? 'Take the tape from the open drawer' : 'Find Viktor’s drawer','Look below the desk lamp for his name.')
        : show('arrival','Find Viktor’s key','What did the handover say he left behind?')
    case 1:
    case 4:
    case 7:
      return show('tv',titles[tape(s)],'Use the CRT on the right of the window desk to insert the tape.')
    case 2:
      if (s.restored) {
        if (!s.checked) return show('patch','Restore the August wiring','August’s Headset entry shows how Viktor wired the circuit. The lower right label has been scraped off.')
        if (!s.signal) return show('radio','Monitor the restored line','Find the rescue frequency in Another Night and LISTEN.')
        return show('terminal','VERIFY the Sector 06 signal','Compare the live transmission against the archived report.')
      }
      if (!s.fuse) return show('locker','Find a ceramic fuse','Look on the upper shelf in the green locker near the exit.')
      if (!s.test) return show('bus','Fit the ceramic fuse','Click the round socket below the five breakers.')
      return show('bus','Cold-start the emergency circuit','Compare Bus card and Fuse. Raise three levers, then hold F and click TEST.')
    case 3:
      return show('locker','Recover the inspection tape','The green locker has an archive shelf below the fuse.')
    case 5:
      if (!s.originals) return show('tools','Locate the original inspection','Read Carbon copy. Viktor hid the records with his tools.')
      if (!s.isolated) return show('map', 'Isolate the damaged pair', quarantine + ' Compare Carbon copy with Lamp drill.')
      return !s.aligned
        ? setup(recover)
        : show(
            'radio', 'Recover both field bursts  ·  ' + s.halves.length + '/2',
            'Listen to Lake and its spur Mill. Check the directory above the desk.',
          )
    case 6:
      return s.archive
        ? show('archive', 'Take the exposed tape', 'Click the cassette inside the pulse archive.')
        : show(
            'archive', 'Combine the two bursts into eight pulses',
            splice + ' Use SHORT and LONG at the low cabinet by the exit.',
          )
    case 8:
      if (s.slips.length < 3) return show('slips','Find Viktor’s field slips  ·  '+s.slips.length+'/3',futureOrder)
      if (s.echo.length < 3) return show('radio','Rewind the witness buffer  ·  '+s.echo.length+'/3',futureOrder)
      if (!s.recovered && !s.joined) return show('editor','Reconstruct the timeline',faultGuide)
      if (!s.recovered) return show('archive','Recover the deleted tracks',unwind)
      if (!s.sealed) return show('editor','Assemble the evidence chain',inquiry)
      if (!s.report) return show('terminal','VERIFY the original report','Load the signed evidence and check your operator number.')
      return show('clock','Recover the override key','Set the interlock to the first cut in FIELD time. Use 12-hour format. Hold F while pressing RELEASE.')
    case 9:
      if (!s.key) return show('map', 'Insert the clock key', 'Look for the override socket below the map.')
      return show(
        'map', 'Route around the outage',
        'Insert the brass key at the map. Visit connected sites from Pine to Base, avoiding Lake and Mill. Click LINK.',
      )
    case 10:
      if (!s.boost)
        return show(
          'bus', 'Switch to rescue power',
          loadRule + ' Click a raised switch to clear the old feeds. F + TEST.',
        )
      if (!s.aligned) return setup(witness)
      if (!s.called) return phoneDuty()
      if (s.forwarded) return show('radio','Answer Elena','Press SEND once more. This time she is speaking to you.')
      if (s.purge) return show('terminal','Erase or keep the evidence','ERASE confirms permanent deletion. VERIFY cancels and returns to the radio.')
      return s.armed ? show('radio','Decide how to log the call','Hold F + SEND for two seconds to forward both records. FAULT opens a deletion order for review.')
        : show('radio','Identify the new caller','LISTEN on the emergency frequency from August.')
    case 11:
      return show('door','Leave the station','Use the steel door by the coat.')
  }
}
function phoneDuty() {
  return {id:'terminal',goal:'Answer the supervisor’s phone',help:'Lift the black receiver on the left of the terminal screen.'}
}
function rack(s, id, n, delta) {
  const mode =
    (s.past === 1 && s.trained) || (!s.past && s.stage === 2 && s.restored)
      ? 0
      : s.past === 3 && s.logs.Crosstalk
        ? 2
        : !s.past && s.stage === 5 && s.isolated
          ? 1
          : !s.past && s.stage === 10 && s.boost
            ? 3
            : -1
  if (mode < 0) return 'No reference signal.  /  ' + objective(s)
  if (!s.past && s.stage === 2 && (s.checked || ['freq','phase','lock'].includes(id))) return objective(s)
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
    if (s.past === 1) return record(s, 'Lamp drill', relayLesson)
    return 'Carrier locked.  /  ' + objective(s)
  }
  if (s.checked) return 'Circuit verified. Match the traces on the Phase monitor.'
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
  if (!s.past && s.stage === 2) return record(s,'Restored line','Return lead in place. A voice is breaking through on the August rescue channel.')
  if (mode === 2)
    return 'Continuity confirmed. Cancel the echo on the Phase monitor. Mirror the green trace.'
  if (mode === 3) return witness
  return 'Continuity confirmed. Match the gold trace to green at the Phase monitor.'
}
// The terminal compares what actually came in with the office copy.
export function ringing(s) {
  return s.past === 2 ? s.warned && !s.pressure
    : s.past === 3 ? s.signature && !s.boss
    : !s.past && s.stage === 10 && s.aligned && !s.called
}
export function display(s) {
  if (ringing(s)) return 'INCOMING CALL|HEAD OFFICE'
  if (s.ending) return s.ending === 'Answered' ? '06 REOPENED|23:48' : '06 CLOSED|ACCESS OK'
  if (s.forwarded) return 'DISPATCHED|RX 23:47'
  if (s.purge) return 'ERASE ALL?|VERIFY: KEEP'
  if (s.past === 3) return s.excised ? 'NO CALL|FILE CLOSED?' : s.buried ? 'BULLETIN|VERIFY' : '06 / FAN LOCK|SIGNED: VIKTOR'
  if (s.past) return s.past === 2 ? 'JOB 06-26|OVERDUE' : 'TEST MODE|04 ONLINE'
  if (s.report) return '417 / PENDING|EXTERNAL TX'
  if (s.stage === 8) return '06 / CLOSED|SIGNED: 417'
  if (s.locked) return 'STATUS CONFLICT|MANUAL RESET'
  if (s.signal) return '06 LIVE|VERIFY'
  return '04 / ACCESS OK|06 CLOSED'
}
export function act(s, id, { safe = false, delta = 1 } = {}) {
  const n = Number(id.slice(-1)), ch = s.channel
  const log = (k,v) => record(s,k,v)
  if (id === 'door') return s.ending ? 'ESCAPED' : s.past ? 'I can’t leave my post.' : s.locked ? 'ACCESS FAILURE / A live emergency is filed as closed.' : 'Access ready. My shift has only just started.'
  if (s.ending) return objective(s)
  if (id === 'directory') return log('Directory','PINE B   /   LAKE E   /   MILL C   /   HILL H   /   FIRE D   /   BASE A')
  if (s.purge) {
    if (id === 'verify') {
      s.purge = false
      return 'Deletion cancelled. The caller is still on the radio.'
    }
    if (id !== 'erase') return 'Decision pending at the terminal. VERIFY keeps the records. ERASE destroys them.'
    s.ending = 'Compliance'
    s.armed = s.purge = s.sealed = s.locked = false
    s.stage = 11
    return log('Closure','OPERATOR 417 / Fault only. No assistance requested.\nSYSTEM / Original evidence deleted. Access restored.\nTECHNICIAN / Four? Did you get my …')
  }
  if (s.forwarded) {
    if (id !== 'send') return objective(s)
    s.stage = 11
    s.ending = 'Answered'
    s.locked = false
    return log('Answered','417 / I hear you.\n23:48 / The minute hand moves. Outside, the rain has stopped.')
  }
  if (id === 'phone') {
    if (!ringing(s)) return 'The line is quiet.'
    if (s.past === 2) {
      s.pressure = true
      return log('Just sign it','SUPERVISOR / Close the work order. It’s been on the schedule for weeks.\nVIKTOR / That doesn’t mean anybody went.\nSUPERVISOR / Two men down and a month of reports behind. I got you Sundays with your boy. Don’t make me change the rota.\nVIKTOR / I’ll check with the crews first.\nORDER / Three reports. Use the Route board and the channel index.')
    }
    if (s.past === 3) {
      s.boss = true
      return log('Hold dispatch','SUPERVISOR / Hold dispatch until you have a second reading. You signed it, Viktor.\nVIKTOR / I could go direct. Rescue keeps a copy of every attachment. Even my signature.\nELENA / Viktor, are you there? Have you sent anyone?\nVIKTOR / I’m here. I’m working on it.\nVIKTOR / The latch stuck once before. Give her another minute. I can log it as a fault.')
    }
    s.called = true
    return log('One more favour','SUPERVISOR / Operator 417. Sector Six is closed. Erase those records and I’ll restore your access.\nSUPERVISOR / There’s a contractor stripping the fans tonight. If he calls, put it down as a fault.\nRADIO / A carrier opens on the external rescue channel.')
  }
  if (id === 'verify') {
    if (!s.past && !s.stage && s.checkedIn) return log('Handover','10 NOV / Sector 06 closed. No valid transmission received. Operator Viktor released at his own request. Keys and all personal effects returned.\n417 / Then why is his coat still on the hook? Even his coffee’s still here.')
    if (!s.past && s.stage === 2 && s.signal) {
      s.locked = true
      s.stage = 3
      resetRack(s)
      return log('Access failure','INCIDENT STATUS CONFLICT / Sector 06 closed. Emergency carrier live.\nACCESS CONTROL FAILURE / The sign-out relay is waiting for two incompatible states. The bolt has dropped.\nMANUAL RECOVERY REQUIRED / Restore the original report. Inspection tape released in Supply.')
    }
    if (s.past === 3 && s.heard && !s.signature) {
      s.signature = true
      return log('Signature','26 OCT / Fan cutoff and mechanical release. Both passed. Signed, Viktor.\nVIKTOR / They’ll want the engineer’s copy. There isn’t one.')
    }
    if (s.past === 3 && s.buried) {
      s.loss = true
      return log('Bulletin','11 NOV · 01:16 / Entry team forced the door. Elena found dead beside the emergency lever.\n'+redaction)
    }
    if (!s.past && s.stage === 8 && s.sealed) {
      s.report = true
      return log('Restored report','RECEIVED 23:47 / Response withheld. Certificate 06-26 unsupported. Operator 417 replaces VIKTOR on the signature line.\nELENA / Station Four, is anyone there?\nRECOVERY / Enter the first call’s FIELD time on the relay clock. Use twelve-hour time. External dispatch must acknowledge this report.')
    }
    return objective(s)
  }
  if (id === 'submit' && s.past === 3 && s.excised) {
    log('Office copy','EMERGENCY TRANSMISSION: NOT RECEIVED\nOPERATOR RESPONSE: NOT REQUIRED\nINCIDENT STATUS: CLOSED')
    s.archive = false
    log('Rewind',futureOrder)
    return finish(s,'III · Unanswered','OFFICE COPY / Emergency transmission not received. Response not required. Incident closed.\nVIKTOR / I signed my name under “not received.” I can still hear her asking.\n17 NOV / The same form is on the terminal. Now it bears my ID, 417. The clock reads 23:47.\nREWIND / '+futureOrder)
  }
  if (id === 'erase') return 'Deletion requires a new fault report. No records changed.'
  const mode = lampMode(s)
  if (mode && (id.startsWith('node') || id === 'link' || id === 'key')) return testLine(s,id,n,mode)
  if (id.startsWith('cut') || id === 'join') return edit(s,id,n)
  if (id === 'tune') {
    s.channel = (ch + delta + 8) % 8
    if (s.channel !== ch) s.armed = false
    return 'Channel ' + channels[s.channel]
  }
  if (/^(src|out|check|freq|phase|lock$)/.test(id)) return rack(s,id,n,delta)
  if (s.incoming && id === 'send') {
    if (ch !== 6) return 'Her voice was on the August test channel. Tune back before replying.'
    s.incoming = false
    if (s.past === 2) {
      s.warned = true
      return log('Promise','VIKTOR / Yes. I promise.\n[ The private line starts ringing. ]')
    }
    s.trained = true
    return log('Headset','VIKTOR / I hear you.\nELENA / Good. Thought you’d fallen asleep again.\nVIKTOR / Only for a minute this time.\nELENA / They might move me next month. Imagine a shift where I’m not the only one down here. Wait … the return just dropped.\n'+induction)
  }
  if (s.past === 1) {
    if (id === 'paper') return log('Training','Night Shift · 22 August / Elena is testing the external rescue channel, one letter below Hill. Any dispatch goes straight outside with a permanent copy of the job sheet.')
    if (id === 'listen' && s.logs.Training) {
      if (ch !== 6) return 'No test carrier here. Check Training and the channel index.'
      if (s.trained) return s.logs.Headset
      s.incoming = true
      return log('First call','ELENA / Station Four, do you hear me?\nVIKTOR / I know her voice better than anyone’s. We’ve never met. One press of SEND to answer.')
    }
    if (id === 'test' && s.proved) {
      if (!safe) return 'Hold F while clicking TEST.'
      log('Bus card',loadRule)
      log('Calibration','Elena / If the green trace dies, RATE counts every site on the bypass including both ends. PHASE is the units digit of the minutes on the original FIELD distress call.')
      const msg = finish(s,'I · Another Night','ELENA / At least I know when I call you, somebody will answer.\n17 NOV / The RETURN label is scraped off. One lead is gone and the other two have been moved. Restore auxiliary power first. See Bus card.\nRESCUE G / External dispatch copies the call and report outside the company.')
      s.patch = [0,1,-1]
      return msg
    }
    return objective(s)
  }
  if (s.past === 2) {
    if (id === 'paper') {
      s.memo = true
      return log('Order','26 OCT / Third double shift. I used to check every seal. Yesterday I initialled six without getting up. Elena wants me on our August test channel.\nSURVEY / Poll the start of PINE → BASE, the four-way junction and the station directly above that junction on the Route board. Build the reel before signing.')
    }
    if (id === 'listen' && s.memo && !s.warned && ch === 6) {
      s.incoming = true
      return log('Warning','ELENA / The fan cut out again. The emergency lever jams under load. Don’t sign until somebody actually comes here.\nVIKTOR / I’ll take care of it.\nELENA / Promise?')
    }
    if (id === 'listen' && s.pressure) {
      if (![1, 2, 3].includes(ch)) return 'No survey crew here. Check the order.'
      if (!s.stations.includes(ch)) s.stations.push(ch)
      if (s.stations.length === 3) log('Editor manual', surveyGuide)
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
        ? 'LAKE  /  Sector 06 · No engineer attended. SIGN anyway?'
        : 'That site does not touch all three witnesses.'
    }
    if (id === 'link' && s.span) {
      s.lamps.fill(true)
      return finish(s,'II · Carbon copy','VIKTOR / LAKE, Sector 06. MILL is its spur. It only has to hold until Monday.\n06-26 / Originals moved to the lining of the red field kit. No visit recorded.')
    }
    return objective(s)
  }
  if (s.past === 3) {
    if (s.buried) return objective(s)
    if (id === 'listen') {
      if (ch !== 4) return 'Rain. A receiver lifting at the other end.'
      if (!s.aligned) return log('Crosstalk','23:47 / Station Four … I need … Two voices, half a second apart.\n'+emergency)
      s.heard = true
      return log('Open line','ELENA / Station Four, I need help.\nVIKTOR / What happened?\nELENA / The ventilation stopped. The emergency lever turns but the door won’t open. There’s a smell like exhaust.\nVIKTOR / Let me pull the inspection.')
    }
    if (id === 'file' && s.boss && ch === 4) {
      s.buried = true
      return log('Fault','VIKTOR / Four to control. Classifying as equipment noise. Closing the line.\nELENA / Viktor? I know you can hear me.\n[ The line goes dead. The tape skips ahead. A bulletin blinks on the terminal. ]')
    }
    return objective(s)
  }
  if (timeline(s)) {
    const slip = {
      coat: ['Pocket','23:51 · FIRE / High gas alarm. A second alarm the office never logged.'],
      paper: ['Carbon','23:55 · PINE / Operator closes the line. The paper says VIKTOR until I blink. Now it says 417.'],
      toolbox: ['Receipt','23:48 · MILL / The night watch logged Elena’s voice.']
    }[id]
    if (slip) {
      if (!s.slips.includes(id)) s.slips.push(id)
      return log('FIELD · '+slip[0],slip[1])
    }
    if (id === 'listen' && s.slips.length === 3) {
      if (s.echo.length === 3) return objective(s)
      if (ch !== [1,3,2][s.echo.length]) {
        s.echo = []
        return 'The buffer slips. Start again from the latest FIELD slip.'
      }
      s.echo.push(ch)
      if (s.echo.length === 3) {
        log('Editor labels',slots.map(i => towers[i]+' / '+timeLabels[i]).join('\n'))
        log('Clock correction',faultGuide)
      }
      return log('Echo '+s.echo.length,[
        '',
        'PINE / Sync pulse. Field watch 23:28. Recorder 23:38.',
        'FIRE / Next pulse. Recorder 23:41. Wall clock 23:56.',
        'MILL / “Viktor, they’ve cancelled your access. They’re coming for the originals.”\n'+faultGuide
      ][s.echo.length])
    }
  }
  if (id === 'short' || id === 'long') {
    const undo = timeline(s) && s.joined
    if (!undo && (s.past || s.stage !== 6 || s.archive)) return objective(s)
    s.knocks += id === 'short' ? '.' : '-'
    if (s.knocks.length < 8) return marks(s.knocks)
    const entered = s.knocks
    s.knocks = ''
    if (entered !== (undo ? restoredPulse : pulse))
      return 'Mismatch. All eight cleared. ' + (undo ? 'Reverse first, then invert the missing cuts.' : 'Alternate the two transmissions.')
    if (undo) {
      s.recovered = true
      s.joined = false
      s.cuts = [...slots]
      log('Evidence chain',inquiry)
      return log('Last note','VIKTOR / I tried to send the originals. They cut my access and called it a resignation.\nVIKTOR / I don’t expect anyone to forgive me. I just don’t want the next person to do the same thing.\n'+inquiry)
    }
    s.archive = true
    return log('Archive master',marks(pulse)+' / Originals recovered. Enclosed cassette marked only 23:47.')
  }
  if (id === 'paper') {
    s.briefed = true
    return log('Welcome','MANAGEMENT / Welcome to Station 04. Your predecessor left for personal reasons. All outstanding tasks have been processed.\nNIGHT ROTA / Test the mains at the Emergency bus with F + TEST. Check in with Base on the radio. VERIFY the last report at the duty terminal.')
  }
  if (id === 'test' && !s.stage && s.briefed) {
    if (!safe) return 'Hold F while pressing TEST.'
    s.power = true
    return log('Mains','MAINS NORMAL / Auxiliary fuse absent. Base expects a check-in. See the channel index above the radio.')
  }
  if (id === 'listen' && !s.stage && s.power && ch === 0) {
    s.checkedIn = true
    return log('Base','BASE / Four, you’re clear. Verify the last report before you sign on. Ignore the closed sector. Nobody’s down there anymore.')
  }
  if (id === 'coat') {
    if (!s.logs.Handover) return 'A work coat. The tag reads VIKTOR. I should finish signing on.'
    s.catch = true
    return log('Pocket note','A desk key. A photograph of a boy holding up a fish. On the back, “Sunday this time, Dad?”')
  }
  if (id === 'toolbox') {
    if (s.stage !== 5) return 'A red field kit. The spanners are arranged in pairs.'
    s.originals = true
    log('Isolation order',quarantine)
    log('Field wiring',recover)
    log('Archive card',splice)
    const notes = log('Viktor’s notes','04 NOV / The signal from Six keeps dropping. Informed management.\n12 NOV / They closed the incident. Why am I still getting calls?\n14 NOV / I disconnected the emergency channel. She still calls.')
    return log('06-26','FIELD KIT / Ventilation trip and seized release reported in September. Inspection sheet blank beneath the carbon. Viktor signed the top copy.\n'+notes+'\nVIKTOR / If they send somebody after me, they need to see the last tape. The archive takes two bursts. Start with Isolation order.')
  }
  if (id === 'drawer') {
    if (!s.catch) return 'Locked. Check Viktor’s coat.'
    s.drawer = !s.drawer
    return s.drawer
      ? s.stage
        ? 'HELP scratched into the wood.'
        : 'A handwritten label. No archive number.'
      : 'Drawer closed.'
  }
  if (id === 'locker') {
    s.cabinet = !s.cabinet
    return 'SUPPLY   /   Emergency stock'
  }
  if (id === 'fuse' && s.cabinet && s.stage === 2) {
    s.fuse = true
    return log('Fuse', 'Stamped 11 A  /  Rated cold-start load. Check Elena’s Bus card.')
  }
  if (
    id.startsWith('vhs') &&
    s.stage === [0, 3, 6][n - 1] &&
    [s.drawer, s.cabinet, s.archive][n - 1]
  ) {
    s.stage++
    return log('VHS '+n,['','22.08.1989 — Night Shift','26.10.1989 — 06-26','23:47'][n])
  }
  if (id === 'tv') {
    if (!tape(s)) return 'No unplayed tape.'
    s.past = tape(s)
    s.channel = 0
    resetRack(s)
    return ['','Another Night / Viktor · A pencilled note under the lamp.','Just Sign It / Viktor · Another double shift. There’s an order on my desk.','Unanswered / Viktor · 23:47. The line I certified is calling.'][s.past]
  }
  if (id === 'socket') {
    if (!s.fuse) return 'Empty socket. Find a spare in supply.'
    s.test = true
    return log('Fuse', 'Installed · 11 A cold-start rating. See Bus card.')
  }
  if (id.startsWith('line') || id === 'test') {
    if (!s.test) return objective(s)
    const rescue = s.stage === 10 && !s.boost
    if (!rescue && (s.stage !== 2 || s.restored))
      return s.stage >= 3 ? 'Emergency bus online.' : 'Mains only. The auxiliary circuit is idle.'
    if (id !== 'test') {
      if (s.sequence.includes(n)) s.sequence = []
      else s.sequence.push(n)
      return s.sequence.map((i) => lines[i]).join(' → ') || 'Breakers cleared.'
    }
    if (!safe) return 'Hold F and click TEST.'
    if (s.sequence.join() !== (rescue ? '0,2,4' : order.join())) {
      s.sequence = []
      return 'Breakers tripped. Compare Bus card with ' + (rescue ? 'Cold start.' : 'the Fuse stamp.')
    }
    if (rescue) {
      s.boost = true
      return log('Witness line', witness)
    }
    s.restored = true
    log('Cold start',s.sequence.map(i => lines[i]+' '+amps[i]+' A').join(' → '))
    return 'Auxiliary power restored. One lead missing on the Patch bay.'
  }
  if (id === 'listen') {
    if (s.stage === 2 && s.checked && ch === 6) {
      s.signal = true
      return log('Unknown caller','06 · ELENA / Station Four … do you hear me?\n417 / I know her voice. I’ve only ever heard it on tape. Sector Six is closed. I need to check the report.')
    }
    if (s.stage === 10 && s.called && ch === 6) {
      s.armed = true
      return log('Live call','TECHNICIAN / Four? I’m dismantling the fan at Six. The latch just went. I can’t get out.\nSUPERVISOR / Log a FAULT and erase the copies. I’ll open your door.\n417 / F + hold SEND forwards his call and the originals to outside rescue. FAULT sends the deletion order to my terminal.')
    }
    if (s.stage === 5 && !s.aligned) return objective(s)
    if (bursts[ch] && [5,6].includes(s.stage)) {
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
    if (!s.report || s.stage !== 8) return objective(s)
    if (id === 'hour') s.hour = 1 + ((s.hour - 1 + delta + 12) % 12)
    if (id === 'minute') s.minute = (s.minute + delta + 60) % 60
    if (id !== 'release') return 'Interlock / '+s.hour+' : '+String(s.minute).padStart(2,'0')
    if (!safe) return 'Hold F and click RELEASE.'
    if (s.hour !== 11 || s.minute !== 47) return 'No call then. Set the first cut in FIELD time. The dial uses twelve hours.'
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
    return 'Bypass complete. See Bus card for the external rescue load.'
  }
  if (s.stage === 10 && s.armed && ch === 6) {
    if (id === 'file') {
      s.purge = true
      s.denials++
      return 'FAULT / Confirm ERASE at the terminal or press VERIFY to cancel. No evidence deleted yet.'
    }
    if (id === 'send' && safe) {
      s.armed = false
      s.forwarded = true
      return log('Outside rescue','EMERGENCY TRANSMISSION FORWARDED / Original report attached.\nOUTSIDE RESCUE / Assistance dispatched. Incident 06 reopened. Stay with us, Four.\nELENA / Station Four, do you hear me?')
    }
  }
  return objective(s)
}
function marks(seq) {
  return [...seq].map((v) => (v === '.' ? '•' : '▬')).join('   ')
}
// Only the player's second explicit request in the field log reveals a solution.
export function solution(s) {
  const fallback = () => objective(s, true)
  if (s.incoming) return "Tune to G and press SEND once."
  if (lampMode(s)) return s.past === 1
    ? 'Reset the board. PINE and BASE each cover three different lamps. Press both, then LINK.'
    : 'Reset to all lit. Toggle LAKE, MILL, HILL and FIRE once each. Only Lake and Mill go dark. Press LINK.'
  if (evidenceMode(s)) return (s.past === 3
    ? 'Mark LAKE, MILL and HILL to remove the call, witness and time signal.'
    : 'Mark LAKE, BASE, PINE in that order to preserve the call, the hold order and the false closure.') +
    ' Touch any marked cut to remove it. Press JOIN.'
  const rackActive = (s.past === 1 && s.trained) || (s.past === 3 && s.logs.Crosstalk) ||
    (!s.past && ((s.stage === 5 && s.isolated) || (s.stage === 10 && s.boost)))
  if (rackActive && !s.aligned) {
    if (s.checked) {
      const [rate, phase] = targetWave(s)
      return 'Set RATE to ' + rate + ' and PHASE to ' + phase + '. Press LOCK.'
    }
    const wiring = s.past === 1 ? 'LOCAL, TAPE, RETURN' : s.past === 3 ? 'LOCAL, RETURN, TAPE'
      : s.stage === 5 ? 'TAPE, RETURN, LOCAL' : 'TAPE, LOCAL, RETURN'
    return 'From top to bottom connect FIELD, DESK and CLOCK respectively to ' + wiring + '. Press CHECK.'
  }
  if (s.past === 1) {
    if (!s.logs.Training) return 'Read the loose sheet on the left of the desk beneath the lamp.'
    if (!s.trained) return 'Elena is on G. Select G, then LISTEN.'
    return 'On the west wall between the clock and the tools, hold F and click TEST.'
  }
  if (!s.stage && s.power && !s.checkedIn) return 'Tune to A and press LISTEN.'
  if (s.past === 2 && !s.memo) return 'Read the order on the paper beneath the desk lamp.'
  if (ringing(s)) return phoneDuty().help
  if (s.past === 2 && !s.warned) return 'Listen on G, the test frequency from August.'
  if (s.past === 2 && s.memo) {
    if (s.stations.length < 3) return 'The start, four-way junction and site above it are Pine B, Fire D and Mill C. Listen to each.'
    if (!s.joined) return 'Swap pairs in the editor until the row reads HILL, PINE, LAKE, MILL, FIRE, BASE. Press JOIN.'
    return 'Select LAKE on the map, then SIGN.'
  }
  if (s.past === 3) return currentDuty(s).id === 'radio' ? (s.boss ? 'Tune to E and click FAULT.' : 'Listen on E.') : fallback()
  if (timeline(s)) {
    if (s.slips.length < 3) return futureOrder
    if (s.echo.length < 3) return 'Listen in this order: '+['B','D','C'].slice(s.echo.length).join(' → ')
    if (!s.joined) return 'R is ten minutes fast and W twenty-five. Join LAKE, MILL, HILL, FIRE, BASE, PINE.'
    return 'Reverse the strip. Flip positions 1, 3 and 4. Enter '+marks(restoredPulse)
  }
  if (!s.stage && !s.briefed) return 'At the left end of the window desk press E on the page beneath the lamp.'
  if (!s.stage && s.logs.Handover) return s.catch ? 'Take the cassette inside the top left drawer beneath the lamp.' : 'Search the coat by the exit.'
  if (s.stage === 2 && s.restored) return !s.checked ? 'FIELD to LOCAL, DESK to TAPE and CLOCK to the unmarked bottom socket. Press CHECK.' : s.signal ? fallback() : 'Listen on G.'
  if (s.stage === 2 && s.fuse) return 'Fit the fuse. Clear any raised switches. Raise RIDGE, PINE, BASE. Hold F and press TEST.'
  if (s.stage === 5 && s.aligned) return 'Listen on E and C.'
  if (s.stage === 6 && !s.archive) return 'Alternate Lake forward and Mill backwards. Enter '+marks(pulse)
  if (s.stage === 8 && s.report) return 'Set 11:47 using HOUR and MIN, then hold F and click RELEASE. Scroll down to turn backwards.'
  if (s.stage === 9) return 'Insert the key and trace PINE → HILL → FIRE → BASE. Press LINK.'
  if (s.stage === 10 && !s.boost) return 'Clear the bank and raise PINE, FIRE, BASE. Hold F and press TEST.'
  if (s.stage === 10 && !s.armed && !s.forwarded) return 'Tune to G and press LISTEN.'
  return fallback()
}
