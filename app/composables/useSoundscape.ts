import type { SoundscapeTrack } from "~/types"

export function useSoundscape(isDark: Readonly<Ref<boolean>>) {
  const playing = ref(false)
  const unavailable = ref(false)
  let context: AudioContext | undefined
  let loops: ReturnType<typeof import("./soundscape/music").renderSoundscape> | undefined
  let tracks: SoundscapeTrack[] = []
  let cat: HTMLAudioElement | undefined
  let lastVoice = -1

  // Three trimmed recordings from https://cc0-sounds.exi.software/collection/micro%20pack%20-%20cat%20meows/
  function meow() {
    const next = lastVoice < 0
      ? Math.floor(Math.random() * 3)
      : (lastVoice + 1 + Math.floor(Math.random() * 2)) % 3

    lastVoice = next
    cat ??= new Audio()
    cat.src = `/audio/meow-${next + 1}.mp3`
    // A new pat can interrupt a pending play request
    void cat.play()
      .catch(() => undefined)
  }

  // Both arrangements loop in sync. Reverse from the current mix if the theme changes mid-fade
  watch(isDark, (dark) => {
    if (!context || !tracks.length) {
      return
    }

    const now = context.currentTime
    const from = Math.atan2(tracks[1]!.level.gain.value, tracks[0]!.level.gain.value)
    const to = dark
      ? Math.PI / 2
      : 0

    for (const [ index, { level }] of tracks.entries()) {
      level.gain.cancelScheduledValues(now)

      for (let i = 0; i <= 16; i++) {
        const progress = i / 16
        const angle = from + ((to - from) * progress)

        level.gain.linearRampToValueAtTime(index
          ? Math.sin(angle)
          : Math.cos(angle), now + (1.65 * progress))
      }
    }
  })

  async function toggleSound() {
    if (playing.value) {
      stop()

      return
    }

    try {
      const studio = context ??= new AudioContext()

      playing.value = true
      await studio.resume()
      loops ??= import("./soundscape/music").then(({ renderSoundscape }) => renderSoundscape())
      const buffers = await loops

      if (!playing.value || tracks.length) {
        return
      }

      const start = studio.currentTime + 0.02

      tracks = buffers.map((buffer, index) => {
        const source = studio.createBufferSource()
        const level = studio.createGain()

        level.gain.value = index === Number(isDark.value)
          ? 1
          : 0
        source.buffer = buffer
        source.loop = true
        source.connect(level)
          .connect(studio.destination)
        source.start(start)

        return {
          source, level,
        }
      })
    } catch {
      stop()
      unavailable.value = true
    }
  }

  function stop() {
    playing.value = false

    for (const { source } of tracks) {
      source.stop()
    }

    tracks = []

    if (context?.state === "running") {
      void context.suspend()
    }
  }

  const visibility = useDocumentVisibility()

  watch(visibility, (state) => {
    if (state === "hidden") {
      cat?.pause()
      stop()
    }
  })

  onBeforeUnmount(() => {
    cat?.pause()
    playing.value = false
    void context?.close()
  })

  return {
    playing, unavailable, toggleSound, meow,
  }
}
