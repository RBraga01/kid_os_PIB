'use client'

import { useCopy } from '@/store/useLanguage'

import { useState, useRef, useEffect } from 'react'
import { logActivity } from '@/lib/api'
import { useAudio } from '@/hooks/useAudio'
import { UI_AUDIO } from '@/lib/uiAudio'

interface Props {
  onComplete: () => void
  onBack: () => void
}

function randomCount(): number {
  return Math.floor(Math.random() * 5) + 1
}

export default function CountingActivity({ onComplete, onBack }: Props) {
  const copy = useCopy()
  const [count, setCount] = useState(randomCount)
  const [correct, setCorrect] = useState(0)
  const [feedback, setFeedback] = useState<'right' | 'wrong' | null>(null)
  const [startedAt] = useState(Date.now)
  const doneRef = useRef(false)
  const { play } = useAudio()

  useEffect(() => {
    play(UI_AUDIO.contar[count - 1])
  }, [count, play])

  const handlePick = (picked: number) => {
    if (feedback || doneRef.current) return
    const isCorrect = picked === count
    setFeedback(isCorrect ? 'right' : 'wrong')
    if (isCorrect) play(UI_AUDIO.correto)
    else play(UI_AUDIO.contar[count - 1])

    setTimeout(() => {
      setFeedback(null)
      if (isCorrect) {
        const next = correct + 1
        setCorrect(next)
        if (next >= 5) {
          doneRef.current = true
          const duration = Math.round((Date.now() - startedAt) / 1000)
          void logActivity({ activity: 'counting', duration_seconds: duration, completed: true })
            .then(onComplete)
          return
        }
      }
      setCount(randomCount())
    }, 600)
  }

  return (
    <div className="relative flex flex-col h-full items-center justify-center gap-10 p-8">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 text-stone-400 text-sm hover:text-stone-700"
      >
        ← {copy.back}
      </button>
      <p className="text-stone-500 text-sm">{correct}/5</p>
      <div
        className="flex flex-wrap gap-4 justify-center max-w-xs"
        data-testid="dot-area"
        data-count={count}
      >
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="w-16 h-16 rounded-full bg-blue-400" />
        ))}
      </div>
      <p className="text-stone-900 text-2xl font-bold">{copy.countQuestion}</p>
      <div className="flex gap-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => handlePick(n)}
            data-testid={`number-btn-${n}`}
            data-number={n}
            className={[
              'w-20 h-20 rounded-full text-stone-900 text-3xl font-bold transition-all',
              feedback === 'right' && n === count
                ? 'bg-green-500'
                : feedback === 'wrong' && n === count
                  ? 'bg-green-500/60'
                  : 'bg-black/10 hover:bg-black/20',
            ].join(' ')}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}
