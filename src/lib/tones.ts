let context: AudioContext | undefined
let voice: OscillatorNode | undefined

export function tone(hz = 1000, seconds = .045, shutter = false) {
  if (!window.AudioContext || !navigator.userActivation?.hasBeenActive) return
  if (!context || context.state === "closed") {
    context = new AudioContext()
    window.addEventListener("pagehide", disposeAudio, { once: true })
  }
  const audio = context
  if (audio.state === "suspended") void audio.resume().catch(() => {})
  voice?.stop()
  const source = audio.createOscillator()
  voice = source
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  const start = audio.currentTime
  source.frequency.setValueAtTime(hz, start)
  source.frequency.exponentialRampToValueAtTime(shutter ? 90 : hz * .8, start + seconds)
  filter.frequency.value = 3000
  gain.gain.setValueAtTime(shutter ? .035 : .15, start)
  gain.gain.exponentialRampToValueAtTime(.0001, start + seconds)
  source.connect(filter).connect(gain).connect(audio.destination)
  source.onended = () => {
    source.disconnect()
    filter.disconnect()
    gain.disconnect()
    if (source === voice) voice = undefined
  }
  source.start()
  source.stop(start + seconds)
}

function disposeAudio() {
  voice?.stop()
  voice = undefined
  void context?.close()
  context = undefined
}
