'use client'

import { useCopy, useLanguage } from '@/store/useLanguage'

import { useState, useEffect } from 'react'
import { ANIMALS, shuffle, type Animal } from '@/lib/activityData'
import { useAudio } from '@/hooks/useAudio'
import { logActivity } from '@/lib/api'
import { UI_AUDIO } from '@/lib/uiAudio'

interface Props {
  onComplete: () => void
  onBack: () => void
}

function pickRound(): { target: Animal; options: Animal[] } {
  const shuffled = shuffle(ANIMALS)
  const target = shuffled[0]
  const options = shuffle([target, ...shuffled.slice(1, 4)])
  return { target, options }
}

export default function AnimalsActivity({ onComplete, onBack }: Props) {
  const copy = useCopy()
  const language = useLanguage((state) => state.language)
  const [round, setRound] = useState(() => pickRound())
  const [correct, setCorrect] = useState(0)
  const [feedback, setFeedback] = useState<'right' | 'wrong' | null>(null)
  const [startedAt] = useState(Date.now)
  const { play } = useAudio()

  useEffect(() => {
    play(UI_AUDIO.animaisPergunta, () => play(round.target.audioFile))
  }, [round, play])

  const handlePick = async (animal: Animal) => {
    if (feedback) return
    const isCorrect = animal.name === round.target.name
    setFeedback(isCorrect ? 'right' : 'wrong')
    if (isCorrect) play(UI_AUDIO.correto)
    else play(animal.audioFile)

    setTimeout(async () => {
      setFeedback(null)
      if (isCorrect) {
        const next = correct + 1
        setCorrect(next)
        if (next >= 5) {
          const duration = Math.round((Date.now() - startedAt) / 1000)
          await logActivity({ activity: 'animals', duration_seconds: duration, completed: true })
          onComplete()
          return
        }
      }
      setRound(pickRound())
    }, 600)
  }

  return (
    <div className="relative flex flex-col h-full items-center justify-center gap-6 p-8">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 text-stone-400 text-sm hover:text-stone-700"
      >
        ← {copy.back}
      </button>
      <p className="text-stone-500 text-sm">{correct}/5</p>
      <div
        className="text-9xl"
        data-testid="animal-question"
        data-answer={round.target.name}
      >
        {round.target.emoji}
      </div>
      <p className="text-stone-900 text-2xl font-bold">{copy.animalQuestion}</p>
      <button
        onClick={() => play(round.target.audioFile)}
        data-testid="replay-audio"
        className="text-stone-500 text-sm underline"
      >
        {copy.listenAgain}
      </button>
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {round.options.map((animal) => (
          <button
            key={animal.name}
            onClick={() => handlePick(animal)}
            data-testid={`animal-option-${animal.name}`}
            data-animal-name={animal.name}
            className={[
              'rounded-2xl py-5 text-stone-900 text-2xl font-semibold transition-all',
              feedback === 'right' && animal.name === round.target.name
                ? 'bg-green-500'
                : feedback === 'wrong' && animal.name === round.target.name
                  ? 'bg-green-500/60'
                  : 'bg-black/10 hover:bg-black/20',
            ].join(' ')}
          >
            {language === 'en' ? animal.englishName : animal.name}
          </button>
        ))}
      </div>
    </div>
  )
}
