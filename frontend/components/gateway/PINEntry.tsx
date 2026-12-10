'use client'

import { useRef, useState } from 'react'
import { verifyPin } from '@/lib/api'
import { useCopy } from '@/store/useLanguage'

interface Props {
  onSuccess: () => void
  onCancel: () => void
}

export default function PINEntry({ onSuccess, onCancel }: Props) {
  const copy = useCopy()
  const [digits, setDigits] = useState('')
  const [error, setError] = useState(false)
  const busyRef = useRef(false)
  // accumulator ref so rapid clicks always see the latest value
  const accRef = useRef('')

  const handleDigit = async (d: string) => {
    if (busyRef.current || accRef.current.length >= 4) return
    const next = accRef.current + d
    accRef.current = next
    setDigits(next)
    if (next.length < 4) return

    busyRef.current = true
    const ok = await verifyPin(next)
    busyRef.current = false

    if (ok) {
      onSuccess()
    } else {
      setError(true)
      setTimeout(() => {
        accRef.current = ''
        setDigits('')
        setError(false)
      }, 800)
    }
  }

  const handleClear = () => {
    const next = accRef.current.slice(0, -1)
    accRef.current = next
    setDigits(next)
    setError(false)
  }

  return (
    <div className="flex flex-col h-full bg-black/90 items-center justify-center gap-10">
      <div className="flex gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={[
              'w-5 h-5 rounded-full border-2 transition-all',
              digits.length > i ? 'bg-white border-white' : 'border-white/30',
              error ? 'border-red-400 bg-red-400' : '',
            ].join(' ')}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            data-testid={`digit-btn-${n}`}
            onClick={() => handleDigit(String(n))}
            className="w-[4.5rem] h-[4.5rem] rounded-full bg-white/10 text-white text-2xl font-bold hover:bg-white/20 active:scale-95 transition-transform"
          >
            {n}
          </button>
        ))}
        <button
          data-testid="cancel-btn"
          onClick={() => { if (!busyRef.current) onCancel() }}
          className="w-[4.5rem] h-[4.5rem] rounded-full bg-white/5 text-white/40 text-sm"
        >
          {copy.exit}
        </button>
        <button
          data-testid="digit-btn-0"
          onClick={() => handleDigit('0')}
          className="w-[4.5rem] h-[4.5rem] rounded-full bg-white/10 text-white text-2xl font-bold hover:bg-white/20"
        >
          0
        </button>
        <button
          data-testid="clear-btn"
          aria-label={copy.clearDigit}
          onClick={handleClear}
          className="w-[4.5rem] h-[4.5rem] rounded-full bg-white/5 text-white/40 text-xl"
        >
          ⌫
        </button>
      </div>
    </div>
  )
}
