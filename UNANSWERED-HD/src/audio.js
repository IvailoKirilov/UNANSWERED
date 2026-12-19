let ctx, master, filter, rainLevel
export function stillness() {
  if (rainLevel) rainLevel.gain.setTargetAtTime(0, ctx.currentTime, .45)
}
export function audio(volume) {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const rain = ctx.createBufferSource()
    rain.buffer = buffer
    rain.loop = true
    filter = ctx.createBiquadFilter()
    filter.frequency.value = 780
    const level = ctx.createGain()
    rainLevel = level
    level.gain.value = 0.18
    rain.connect(filter).connect(level).connect(master)
    rain.start()
    // A slow filter sweep turns the noise buffer into wind through the trees.
    const wind = ctx.createBiquadFilter(),
      gust = ctx.createOscillator(),
      depth = ctx.createGain()
    wind.type = 'bandpass'
    wind.frequency.value = 310
    wind.Q.value = 2
    gust.frequency.value = 0.077
    depth.gain.value = 145
    gust.connect(depth).connect(wind.frequency)
    gust.start()
    rain.connect(wind).connect(level)
    for (const f of [49, 49.34, 98.2]) {
      const hum = ctx.createOscillator(),
        gain = ctx.createGain()
      hum.frequency.value = f
      gain.gain.value = 0.025
      hum.connect(gain).connect(master)
      hum.start()
    }
  }
  ctx.resume()
  master.gain.value = volume / 100
}
export function tone(f = 280, d = 0.11, delay = 0) {
  if (!ctx) return
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + delay
  o.type = 'triangle'
  o.frequency.value = f
  g.gain.setValueAtTime(0.17, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + d)
}
export function staticFX() {
  if (!ctx) return
  filter.frequency.cancelScheduledValues(ctx.currentTime)
  filter.frequency.setValueAtTime(8000, ctx.currentTime)
  filter.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 1.6)
}
export function mute() {
  ctx?.suspend()
}
// A contact microphone on the wall picks up a second set of footsteps.
// The last tape pans them opposite the player's movement.
export function contact(pan, delay = 0, level = 0.075) {
  if (!ctx) return
  const start = ctx.currentTime + delay
  const pos = ctx.createStereoPanner()
  pos.pan.value = pan
  pos.connect(master)
  for (const [hz, duration] of [
    [103, 0.33],
    [178, 0.18],
    [454, 0.059],
  ]) {
    const o = ctx.createOscillator(),
      env = ctx.createGain()
    o.frequency.setValueAtTime(hz, start)
    o.frequency.exponentialRampToValueAtTime(hz * 0.65, start + duration)
    env.gain.setValueAtTime(0.00001, start)
    env.gain.linearRampToValueAtTime((level * 100) / hz, start + 0.006)
    env.gain.exponentialRampToValueAtTime(0.00001, start + duration)
    o.connect(env).connect(pos)
    o.start(start)
    o.stop(start + duration)
  }
}
// A capstan coasting to a stop, or running up in reverse.
export function spool(reverse) {
  if (!ctx) return
  const t = ctx.currentTime
  for (const a of [1, 1.016, 2]) {
    const o = ctx.createOscillator(),
      g = ctx.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime((reverse ? 48 : 390) * a, t)
    o.frequency.exponentialRampToValueAtTime((reverse ? 390 : 48) * a, t + 1.79)
    g.gain.setValueAtTime(0.00001, t)
    g.gain.linearRampToValueAtTime(0.039 / a, t + 0.53)
    g.gain.exponentialRampToValueAtTime(0.00001, t + 1.85)
    o.connect(g).connect(master)
    o.start()
    o.stop(t + 1.9)
  }
}
