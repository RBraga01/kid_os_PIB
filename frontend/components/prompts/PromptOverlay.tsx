'use client'

import { useEffect } from 'react'
import { useAudio } from '@/hooks/useAudio'
import { useCopy, useLanguage } from '@/store/useLanguage'
import { UI_AUDIO, promptAudio } from '@/lib/uiAudio'

interface Props {
  prompt: string
  promptId: number
  onAccept: () => void
  onDismiss: () => void
}

export default function PromptOverlay({ prompt, promptId, onAccept, onDismiss }: Props) {
  const { play } = useAudio()
  const copy = useCopy()
  const language = useLanguage((state) => state.language)

  useEffect(() => {
    let stopPrompt: ReturnType<typeof play>
    const stopCongratulations = play(UI_AUDIO.parabens, () => { stopPrompt = play(promptAudio(promptId)) })
    return () => {
      stopCongratulations?.()
      stopPrompt?.()
    }
  }, [promptId, language, play])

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
          {copy.acceptPrompt}
        </button>
        <button
          onClick={onDismiss}
          data-testid="prompt-dismiss"
          className="bg-white/10 text-white px-8 py-4 rounded-full text-xl hover:bg-white/20 active:scale-95 transition-all"
        >
          {copy.dismissPrompt}
        </button>
      </div>
    </div>
  )
}
