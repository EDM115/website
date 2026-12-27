import type { SoundscapeNote } from "~/types"

const rate = 32000
const beat = 0.75
const duration = 32 * beat
const chords = [
  [ 38, 57, 61, 64, 66 ],
  [ 33, 56, 59, 61, 64 ],
  [ 37, 56, 59, 64, 68 ],
  [ 30, 54, 57, 61, 64 ],
]
const melody = [ 76, 73, 71, 69, 68, 69, 73, 76, 80, 78, 76, 73, 71, 73, 68, 66 ]

function frequency(midi: number) {
  return 440 * (2 ** ((midi - 69) / 12))
}

function instrument(studio: OfflineAudioContext, wave?: PeriodicWave) {
  return function note(midi: number, start: number, volume: number, decay: number, pan: number) {
    const oscillator = studio.createOscillator()
    const envelope = studio.createGain()
    const position = studio.createStereoPanner()
    const end = Math.min(start + decay, duration - 0.01)

    position.pan.value = pan
    oscillator.frequency.value = frequency(midi)

    if (wave) {
      oscillator.setPeriodicWave(wave)
    } else {
      oscillator.type = midi < 48
        ? "triangle"
        : "sine"
    }

    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(volume, start + (decay > 2
      ? 0.24
      : 0.015))
    envelope.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(envelope)
      .connect(position)
      .connect(studio.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }
}

function dusk() {
  const studio = new OfflineAudioContext(2, duration * rate, rate)
  const note = instrument(studio)

  for (let bar = 0; bar < 8; bar++) {
    const start = bar * 4 * beat
    const chord = chords[bar % chords.length]!

    chord.forEach((key, index) => {
      note(key, start + (index * 0.04 * beat), index
        ? 0.078
        : 0.1, 4, (index - 2) * 0.15)
    })

    for (const [ index, offset ] of [ 0.5, 2 ].entries()) {
      const key = melody[(bar * 2) + index]!

      note(key, start + (offset * beat), 0.072, 1.8, 0.22)
      note(key, start + ((offset + 0.75) * beat), 0.025, 1.3, -0.36)
    }
  }

  return studio.startRendering()
}

// Make the drum hits once and reuse them throughout the break
function drumKit(studio: OfflineAudioContext) {
  const kick = studio.createBuffer(1, rate * 0.28, rate)
  const snare = studio.createBuffer(1, kick.length, rate)
  const hat = studio.createBuffer(1, kick.length, rate)
  const thump = kick.getChannelData(0)
  const snap = snare.getChannelData(0)
  const tick = hat.getChannelData(0)
  let previous = 0
  let body = 0

  for (let i = 0; i < kick.length; i++) {
    const t = i / rate
    const noise = (Math.random() * 2) - 1
    const high = noise - previous
    const kickPhase = (51 * t) + (2.55 * (1 - Math.exp(-t * 76)))
    const snarePhase = (181 * t) + (0.72 * (1 - Math.exp(-t * 138)))

    body += (noise - body) * 0.48
    thump[i] = (Math.sin(2 * Math.PI * kickPhase) * Math.exp(-t * 21)) + (high * 0.15 * Math.exp(-t * 320))
    snap[i] = (Math.sin(2 * Math.PI * snarePhase) * Math.exp(-t * 33) * 0.73) + ((body + (high * 0.29)) * Math.exp(-t * 19))
    tick[i] = high * Math.exp(-t * 64)
    previous = noise
  }

  function hit(buffer: AudioBuffer, time: number, volume: number, speed = 1) {
    const source = studio.createBufferSource()
    const gain = studio.createGain()

    source.buffer = buffer
    source.playbackRate.value = speed
    gain.gain.value = volume
    source.connect(gain)
      .connect(studio.destination)
    source.start(time)
  }

  return {
    kick, snare, hat, hit,
  }
}

function bass(studio: OfflineAudioContext, key: number, start: number, length: number, accent: boolean) {
  const sub = studio.createOscillator()
  const upper = studio.createOscillator()
  const filter = studio.createBiquadFilter()
  const mix = studio.createGain()
  const envelope = studio.createGain()
  const end = start + length

  sub.frequency.value = frequency(key)
  upper.type = "sawtooth"
  upper.frequency.value = sub.frequency.value * 2.01
  mix.gain.value = 0.32
  filter.Q.value = 3
  filter.frequency.setValueAtTime(125, start)
  filter.frequency.exponentialRampToValueAtTime(accent
    ? 780
    : 345, start + (length * 0.36))
  filter.frequency.exponentialRampToValueAtTime(115, end)
  upper.connect(filter)
    .connect(mix)
    .connect(envelope)
  sub.connect(envelope)
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(0.084, start + 0.045)
  envelope.gain.linearRampToValueAtTime(0.064, end - 0.04)
  envelope.gain.linearRampToValueAtTime(0, end)
  envelope.connect(studio.destination)
  sub.start(start)
  upper.start(start)
  sub.stop(end)
  upper.stop(end)
}

// Sixteen bars at 160 BPM share the same downbeat and chord changes as the eight bars at dusk
function day() {
  const studio = new OfflineAudioContext(2, duration * rate, rate)
  const {
    kick, snare, hat, hit,
  } = drumKit(studio)
  const step = beat / 8
  const pad = instrument(studio)
  const pluck = instrument(studio, studio.createPeriodicWave(new Float32Array(7), new Float32Array([ 0, 1, 0.28, 0.14, 0.06, 0, 0.03 ])))

  for (let bar = 0; bar < 16; bar++) {
    const start = bar * 16 * step
    const chord = chords[Math.floor(bar / 2) % chords.length]!
    const root = chord[0]!
    const fill = bar % 4 === 3
    const halfTime = bar % 8 === 7

    function at(sixteenth: number) {
      return start + (sixteenth * step)
    }

    hit(kick, start, 0.164)

    if (halfTime) {
      hit(snare, at(8), 0.115, 0.88)
      hit(kick, at(13), 0.102)
    } else {
      hit(kick, at(10), 0.147)
      hit(snare, at(4), 0.105)
      hit(snare, at(12), 0.112)
      hit(snare, at(bar % 2
        ? 7
        : 9), 0.032, 1.18)
    }

    if (fill) {
      hit(kick, at(7), 0.082)
      hit(snare, at(14), 0.045, 1.12)
    }

    for (let i = 0; i < 16; i += 2) {
      const offbeat = i % 4 !== 0

      hit(hat, at(i) + (offbeat
        ? 0.006
        : 0), offbeat
        ? 0.033
        : 0.014, i === 6
        ? 0.63
        : 1)
    }

    if (halfTime) {
      bass(studio, root, at(1), step * 6.5, true)
      bass(studio, root + 12, at(9), step * 2, true)
      bass(studio, root, at(11), step * 2, true)
    } else {
      bass(studio, root, at(1), step * 5, false)
      bass(studio, root + (bar % 2
        ? 7
        : 0), at(6.5), step * 3, true)
      bass(studio, fill
        ? root + 12
        : root, at(11), step * 4.5, bar % 2 === 0)
    }

    if (bar % 2 === 0) {
      chord.slice(1)
        .forEach((key, i) => {
          pad(key, start + 0.075 + (i * 0.02), 0.052, 3.2, (i - 1.5) * 0.34)
        })
    }

    const lead = melody[bar]!
    const phrase: SoundscapeNote[] = bar % 2
      ? [[ 0, lead ], [ 6, chord[4]! ], [ 10, chord[2]! + 12 ]]
      : [[ 2, chord[3]! ], [ 4, lead ], [ 7, chord[2]! ], [ 12, chord[4]! ]]

    for (const [ offset, pitch ] of phrase) {
      pluck(pitch, at(offset), pitch === lead
        ? 0.068
        : 0.043, 1.06, 0.16)
      pluck(pitch, at(offset + 3), 0.018, 0.73, -0.49)
    }
  }

  return studio.startRendering()
}

export function renderSoundscape() {
  return Promise.all([ day(), dusk() ])
}
