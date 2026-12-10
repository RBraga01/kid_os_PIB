'use client'

import { useCopy, useLanguage } from '@/store/useLanguage'

import { useState, useEffect } from 'react'
import { COLOURS, shuffle, type Colour } from '@/lib/activityData'
import { logActivity } from '@/lib/api'
import { useAudio } from '@/hooks/useAudio'
import { UI_AUDIO } from '@/lib/uiAudio'

interface Props {
  onComplete: () => void
  onBack: () => void
}

function pickRound(): { target: Colour; options: Colour[] } {
  const shuffled = shuffle(COLOURS)
  const target = shuffled[0]
  const options = shuffle([target, ...shuffled.slice(1, 4)])
  return { target, options }
}

export default function ColoursActivity({ onComplete, onBack }: Props) {
  const copy = useCopy()
  const language = useLanguage((state) => state.language)
  const [round, setRound] = useState(() => pickRound())
  const [correct, setCorrect] = useState(0)
  const [feedback, setFeedback] = useState<'right' | 'wrong' | null>(null)
  const [startedAt] = useState(Date.now)
  const { play } = useAudio()

  useEffect(() => {
    play(UI_AUDIO.coresPergunta)
  }, [round, play])

  const handlePick = async (colour: Colour) => {
    if (feedback) return
    const isCorrect = colour.name === round.target.name
    setFeedback(isCorrect ? 'right' : 'wrong')
    if (isCorrect) play(UI_AUDIO.correto)

    setTimeout(async () => {
      setFeedback(null)
      if (isCorrect) {
        const next = correct + 1
        setCorrect(next)
        if (next >= 5) {
          const duration = Math.round((Date.now() - startedAt) / 1000)
          await logActivity({ activity: 'colours', duration_seconds: duration, completed: true })
          onComplete()
          return
        }
      }
      setRound(pickRound())
    }, 600)
  }

  return (
    <div className="relative flex flex-col h-full items-center justify-center gap-8 p-8">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 text-stone-400 text-sm hover:text-stone-700"
      >
        ← {copy.back}
      </button>
      <p className="text-stone-500 text-sm">{correct}/5</p>
      <div
        className="w-44 h-44 rounded-3xl shadow-lg"
        style={{ backgroundColor: round.target.hex }}
        data-testid="colour-question"
        data-answer={round.target.name}
      />
      <p className="text-stone-900 text-2xl font-bold">{copy.colourQuestion}</p>
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {round.options.map((colour) => (
          <button
            key={colour.name}
            onClick={() => handlePick(colour)}
            data-testid={`colour-option-${colour.name}`}
            data-colour-name={colour.name}
            className={[
              'rounded-2xl py-5 text-stone-900 text-2xl font-semibold transition-all',
              feedback === 'right' && colour.name === round.target.name
                ? 'bg-green-500'
                : feedback === 'wrong' && colour.name === round.target.name
                  ? 'bg-green-500/60'
                  : 'bg-black/10 hover:bg-black/20',
            ].join(' ')}
            style={{ borderLeft: `6px solid ${colour.hex}` }}
          >
            {language === 'en' ? colour.englishName : colour.name}
          </button>
        ))}
      </div>
    </div>
  )
}
