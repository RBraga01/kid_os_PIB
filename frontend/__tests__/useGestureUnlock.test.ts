import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGestureUnlock } from '@/hooks/useGestureUnlock'

describe('useGestureUnlock', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts in idle state', () => {
    const { result } = renderHook(() => useGestureUnlock())
    expect(result.current.state).toBe('idle')
  })

  it('transitions to partial after 1 eye tap', () => {
    const { result } = renderHook(() => useGestureUnlock())
    act(() => result.current.onZone('eyeL'))
    expect(result.current.state).toBe('partial')
  })

  it('transitions to ready_for_hold after 3 eye taps', () => {
    const { result } = renderHook(() => useGestureUnlock())
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.onZone('eyeL'))
    expect(result.current.state).toBe('ready_for_hold')
  })

  it('ignores non-eyeL zones for first factor', () => {
    const { result } = renderHook(() => useGestureUnlock())
    act(() => result.current.onZone('nose'))
    expect(result.current.state).toBe('idle')
  })

  it('resets to idle after 3 s timeout', () => {
    const { result } = renderHook(() => useGestureUnlock())
    act(() => result.current.onZone('eyeL'))
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(result.current.state).toBe('idle')
  })

  it('unlocks after 3 eye taps then mouth hold', () => {
    const { result } = renderHook(() => useGestureUnlock())
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.onZoneHold('mouth'))
    expect(result.current.state).toBe('unlocked')
  })

  it('does NOT unlock on mouth hold before 3 eye taps', () => {
    const { result } = renderHook(() => useGestureUnlock())
    act(() => result.current.onZoneHold('mouth'))
    expect(result.current.state).toBe('idle')
  })

  it('reset returns to idle', () => {
    const { result } = renderHook(() => useGestureUnlock())
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.onZone('eyeL'))
    act(() => result.current.reset())
    expect(result.current.state).toBe('idle')
  })
})
