'use client'

import { useState, useCallback, useRef } from 'react'
import { logActivity } from '@/lib/api'

function playPop() {
  try {
    const ctx = new AudioContext()
    const bufLen = Math.floor(ctx.sampleRate * 0.045)
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 5)
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 900
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(2.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04)
    noise.connect(hp)
    hp.connect(gain)
    gain.connect(ctx.destination)
    noise.start()
    noise.onended = () => ctx.close()
  } catch {}
}

const TARGET_POPS = 10
const BUBBLE_COLOURS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ef4444', '#eab308']

interface Bubble {
  id: number
  x: number
  y: number
  r: number
  colour: string
  popped: boolean
}

function makeBubble(id: number): Bubble {
  return {
    id,
    x: 10 + Math.random() * 80,
    y: 10 + Math.random() * 75,
    r: 44 + Math.random() * 32,
    colour: BUBBLE_COLOURS[Math.floor(Math.random() * BUBBLE_COLOURS.length)],
    popped: false,
  }
}

const INITIAL_BUBBLE_COUNT = 6

export default function BubblePopActivity({
  onComplete,
  onBack,
}: {
  onComplete: () => void
  onBack: () => void
}) {
  const nextIdRef = useRef(INITIAL_BUBBLE_COUNT)
  const [bubbles, setBubbles] = useState<Bubble[]>(() =>
    Array.from({ length: INITIAL_BUBBLE_COUNT }, (_, i) => makeBubble(i)),
  )
  const [pops, setPops] = useState(0)
  const startRef = useRef(Date.now())
  const doneRef = useRef(false)

  const handlePop = useCallback(
    async (id: number) => {
      if (doneRef.current) return
      playPop()

      setBubbles((prev) => {
        const updated = prev.map((b) => (b.id === id ? { ...b, popped: true } : b))
        const alive = updated.filter((b) => !b.popped)
        const newBubble = makeBubble(nextIdRef.current++)
        return alive.length < 4 ? [...updated, newBubble] : updated
      })

      setPops((prev) => {
        const next = prev + 1
        if (next >= TARGET_POPS && !doneRef.current) {
          doneRef.current = true
          const duration = Math.round((Date.now() - startRef.current) / 1000)
          logActivity({ activity: 'bubble-pop', duration_seconds: duration, completed: true }).then(
            onComplete,
          )
        }
        return next
      })
    },
    [onComplete],
  )

  return (
    <div className="relative h-full overflow-hidden select-none">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 text-stone-500 text-sm hover:text-stone-800 z-10"
      >
        ← Voltar
      </button>
      <p
        className="absolute top-4 right-4 text-stone-600 text-sm z-10"
        data-testid="pop-count"
      >
        {pops}/{TARGET_POPS}
      </p>
      {bubbles
        .filter((b) => !b.popped)
        .map((bubble) => (
          <button
            key={bubble.id}
            data-testid={`bubble-${bubble.id}`}
            onPointerDown={() => handlePop(bubble.id)}
            className="absolute rounded-full opacity-85 hover:opacity-100 active:scale-90 transition-transform"
            style={{
              left: `${bubble.x}%`,
              top: `${bubble.y}%`,
              width: bubble.r * 2,
              height: bubble.r * 2,
              transform: 'translate(-50%, -50%)',
              backgroundColor: bubble.colour,
            }}
            aria-label="Rebenta a bolha"
          />
        ))}
    </div>
  )
}
