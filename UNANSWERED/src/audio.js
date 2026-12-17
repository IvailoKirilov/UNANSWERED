let ctx, master, filter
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
