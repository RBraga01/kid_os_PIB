'use client'

import { useCopy } from '@/store/useLanguage'

import { useState, useRef, useEffect } from 'react'
import { MEMORY_EMOJIS, shuffle } from '@/lib/activityData'
import { logActivity } from '@/lib/api'
import { useAudio } from '@/hooks/useAudio'
import { UI_AUDIO } from '@/lib/uiAudio'

interface Card {
  id: number
  emoji: string
  flipped: boolean
  matched: boolean
}

function makeCards(): Card[] {
  const pairs = [...MEMORY_EMOJIS, ...MEMORY_EMOJIS]
  return shuffle(pairs).map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))
}

export default function MemoryCardsActivity({
  onComplete,
  onBack,
}: {
  onComplete: () => void
  onBack: () => void
}) {
  const copy = useCopy()
  const [cards, setCards] = useState<Card[]>(makeCards)
  const flippedIds = useRef<number[]>([])
  const lockRef = useRef(false)
  const [startedAt] = useState(Date.now)
  const completed = useRef(false)
  const { play } = useAudio()

  useEffect(() => {
    play(UI_AUDIO.memoria)
  }, [play])

  useEffect(() => {
    if (completed.current || !cards.every((card) => card.matched)) return
    completed.current = true
    const duration = Math.round((Date.now() - startedAt) / 1000)
    void logActivity({ activity: 'memory-cards', duration_seconds: duration, completed: true })
      .then(onComplete)
  }, [cards, onComplete, startedAt])

  const handleFlip = (id: number) => {
    if (lockRef.current) return
    const card = cards.find((c) => c.id === id)
    if (!card || card.flipped || card.matched) return

    const newCards = cards.map((c) => (c.id === id ? { ...c, flipped: true } : c))
    setCards(newCards)
    flippedIds.current = [...flippedIds.current, id]

    if (flippedIds.current.length === 2) {
      lockRef.current = true
      const [a, b] = flippedIds.current.map((fid) => newCards.find((c) => c.id === fid)!)
      flippedIds.current = []

      if (a.emoji === b.emoji) {
        const matched = newCards.map((c) =>
          c.id === a.id || c.id === b.id ? { ...c, matched: true } : c,
        )
        setCards(matched)
        lockRef.current = false
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c)),
          )
          lockRef.current = false
        }, 800)
      }
    }
  }

  return (
    <div className="relative flex flex-col h-full items-center justify-center gap-8 p-6">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 text-stone-400 text-sm hover:text-stone-700"
      >
        ← {copy.back}
      </button>
      <p className="text-stone-900 text-2xl font-bold">{copy.pairsQuestion}</p>
      <div className="grid grid-cols-4 gap-4">
        {cards.map((card) => (
          <button
            key={card.id}
            data-testid={`card-${card.id}`}
            onClick={() => handleFlip(card.id)}
            className={[
              'w-24 h-24 rounded-2xl flex items-center justify-center text-5xl transition-all',
              card.matched
                ? 'bg-green-500/30 opacity-40'
                : 'bg-black/10 hover:bg-black/20',
            ].join(' ')}
          >
            {card.flipped || card.matched ? (
              <span data-testid="card-face">{card.emoji}</span>
            ) : (
              <span data-testid="card-back" className="text-stone-500 text-2xl font-bold">
                ?
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
