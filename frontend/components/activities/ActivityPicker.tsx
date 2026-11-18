'use client'

import { type Screen } from '@/store/useScreen'
import { useAudio } from '@/hooks/useAudio'
import { pickerAudio } from '@/lib/uiAudio'

interface ActivityPickerProps {
  onSelect: (screen: Screen) => void
  onBack: () => void
}

const ACTIVITIES: { screen: Screen; label: string; emoji: string }[] = [
  { screen: 'colours',      label: 'Cores',    emoji: '🎨' },
  { screen: 'animals',      label: 'Animais',  emoji: '🐾' },
  { screen: 'bubble-pop',   label: 'Bolhas',   emoji: '🫧' },
  { screen: 'memory-cards', label: 'Memória',  emoji: '🃏' },
  { screen: 'counting',     label: 'Contar',   emoji: '🔢' },
]

export default function ActivityPicker({ onSelect, onBack }: ActivityPickerProps) {
  const { play } = useAudio()

  return (
    <div className="flex flex-col h-full items-center justify-center gap-8 p-8">
      <h1 className="text-stone-900 text-3xl font-bold">O que queres fazer?</h1>
      <div className="grid grid-cols-3 gap-5 w-full max-w-2xl">
        {ACTIVITIES.map(({ screen, label, emoji }) => (
          <button
            key={screen}
            onClick={() => { const a = pickerAudio(screen); if (a) play(a, () => onSelect(screen)); else onSelect(screen) }}
            className="flex flex-col items-center justify-center bg-black/10 rounded-3xl p-8 gap-3 hover:bg-black/20 active:scale-95 transition-transform"
            data-testid={`activity-btn-${screen}`}
          >
            <span className="text-7xl">{emoji}</span>
            <span className="text-stone-900 text-2xl font-semibold">{label}</span>
          </button>
        ))}
      </div>
      <button onClick={onBack} className="text-stone-500 text-sm mt-2">
        Voltar
      </button>
    </div>
  )
}
