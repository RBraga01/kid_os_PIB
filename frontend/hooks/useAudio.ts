import { useCallback } from 'react'
import { useVoiceSettings } from '@/store/useVoiceSettings'

// One shared audio element across all components — new play() always cancels previous
let _shared: HTMLAudioElement | null = null

interface AudioHook {
  play: (src: string, onEnded?: () => void) => (() => void) | undefined
}

function playViaBrowser(
  src: string,
  volume: number,
  rate: number,
  onEnded?: () => void,
): (() => void) | undefined {
  if (typeof window === 'undefined' || !window.Audio) {
    onEnded?.()
    return
  }
  if (_shared) {
    _shared.pause()
    _shared.currentTime = 0
  }
  const audio = new Audio(src)
  audio.volume = volume
  audio.playbackRate = rate
  _shared = audio
  let completed = false
  const finish = () => {
    if (completed || _shared !== audio) return
    completed = true
    onEnded?.()
  }
  if (onEnded) {
    audio.addEventListener('ended', finish, { once: true })
    audio.addEventListener('error', finish, { once: true })
  }
  audio.play()?.catch(finish)
  return () => {
    if (_shared !== audio) return
    _shared = null
    audio.pause()
  }
}

export function useAudio(): AudioHook {
  const volume = useVoiceSettings((s) => s.volume)
  const rate = useVoiceSettings((s) => s.rate)

  const play = useCallback(
    (src: string, onEnded?: () => void) => {
      if (typeof window === 'undefined') return

      return playViaBrowser(src, volume, rate, onEnded)
    },
    [volume, rate],
  )

  return { play }
}
