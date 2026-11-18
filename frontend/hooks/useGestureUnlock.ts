import { useState, useRef, useCallback } from 'react'
import { type ZoneName } from '@/components/face/TouchZones'

export type GestureState = 'idle' | 'partial' | 'ready_for_hold' | 'unlocked'

interface GestureUnlock {
  state: GestureState
  onZone: (zone: ZoneName) => void
  onZoneHold: (zone: ZoneName) => void
  reset: () => void
}

export function useGestureUnlock(): GestureUnlock {
  const [state, setState] = useState<GestureState>('idle')
  const tapCountRef = useRef(0)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearResetTimer = useCallback(() => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
  }, [])

  const reset = useCallback(() => {
    clearResetTimer()
    tapCountRef.current = 0
    setState('idle')
  }, [clearResetTimer])

  const onZone = useCallback(
    (zone: ZoneName) => {
      if (zone !== 'eyeL') return

      clearResetTimer()
      tapCountRef.current += 1

      if (tapCountRef.current >= 3) {
        tapCountRef.current = 0
        setState('ready_for_hold')
      } else {
        setState('partial')
        resetTimerRef.current = setTimeout(() => {
          tapCountRef.current = 0
          setState('idle')
        }, 3000)
      }
    },
    [clearResetTimer],
  )

  const onZoneHold = useCallback((zone: ZoneName) => {
    if (zone !== 'mouth') return
    setState((prev) => (prev === 'ready_for_hold' ? 'unlocked' : prev))
  }, [])

  return { state, onZone, onZoneHold, reset }
}
