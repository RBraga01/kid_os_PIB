'use client'

import { useEffect } from 'react'
import { useVoiceSettings } from '@/store/useVoiceSettings'
import { UI_AUDIO, PROMPT_AUDIO_MAP } from '@/lib/uiAudio'

interface Props {
  prompt: string
  onAccept: () => void
  onDismiss: () => void
}

export default function PromptOverlay({ prompt, onAccept, onDismiss }: Props) {
  const volume = useVoiceSettings((s) => s.volume)
  const rate = useVoiceSettings((s) => s.rate)

  useEffect(() => {
    const promptSrc = PROMPT_AUDIO_MAP[prompt]
    const parabens = new Audio(UI_AUDIO.parabens)
    parabens.volume = volume
    parabens.playbackRate = rate
    parabens.play()?.catch(() => {})
    if (promptSrc) {
      parabens.addEventListener('ended', () => {
        const p = new Audio(promptSrc)
        p.volume = volume
        p.playbackRate = rate
        p.play()?.catch(() => {})
      }, { once: true })
    }
  }, [prompt, volume, rate])

  return (
    <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-8 p-8 z-50">
      <div className="text-6xl" aria-hidden="true">🌟</div>
      <p
        className="text-white text-center text-2xl font-bold leading-relaxed max-w-md"
        data-testid="prompt-text"
      >
        {prompt}
      </p>
      <div className="flex gap-4">
        <button
          onClick={onAccept}
          data-testid="prompt-accept"
          className="bg-green-500 text-white px-8 py-4 rounded-full text-xl font-bold hover:bg-green-400 active:scale-95 transition-all"
        >
          Vamos lá!
        </button>
        <button
          onClick={onDismiss}
          data-testid="prompt-dismiss"
          className="bg-white/10 text-white px-8 py-4 rounded-full text-xl hover:bg-white/20 active:scale-95 transition-all"
        >
          Mais tarde
        </button>
      </div>
    </div>
  )
}
