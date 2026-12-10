'use client'

import { type Screen } from '@/store/useScreen'
import { useCopy } from '@/store/useLanguage'
import { useEffect, useRef } from 'react'
import { useAudio } from '@/hooks/useAudio'
import { pickerAudio } from '@/lib/uiAudio'

interface ActivityPickerProps {
  onSelect: (screen: Screen) => void
  onBack: () => void
}

const ACTIVITIES = [
  { screen: 'colours', emoji: '🎨' },
  { screen: 'animals', emoji: '🐾' },
  { screen: 'bubble-pop', emoji: '🫧' },
  { screen: 'memory-cards', emoji: '🃏' },
  { screen: 'counting', emoji: '🔢' },
] as const

export default function ActivityPicker({ onSelect, onBack }: ActivityPickerProps) {
  const { play } = useAudio()
  const copy = useCopy()
  const stop = useRef<ReturnType<typeof play>>(undefined)
  useEffect(() => () => stop.current?.(), [])

  return (
    <div className="flex flex-col h-full items-center justify-center gap-8 p-8">
      <h1 className="text-stone-900 text-3xl font-bold">{copy.activityMenu}</h1>
      <div className="grid grid-cols-3 gap-5 w-full max-w-2xl">
        {ACTIVITIES.map(({ screen, emoji }) => (
          <button
            key={screen}
            onClick={() => {
              const audio = pickerAudio(screen)
              if (audio) stop.current = play(audio, () => onSelect(screen))
              else onSelect(screen)
            }}
            className="flex flex-col items-center justify-center bg-black/10 rounded-3xl p-8 gap-3 hover:bg-black/20 active:scale-95 transition-transform"
            data-testid={`activity-btn-${screen}`}
          >
            <span className="text-7xl">{emoji}</span>
            <span className="text-stone-900 text-2xl font-semibold">{copy.activities[screen]}</span>
          </button>
        ))}
      </div>
      <button onClick={onBack} className="text-stone-500 text-sm mt-2">
        {copy.back}
      </button>
    </div>
  )
}
