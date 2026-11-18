import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useIdleTimer } from '@/hooks/useIdleTimer'

describe('useIdleTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('fires callback after timeout with no events', () => {
    const onIdle = vi.fn()
    renderHook(() => useIdleTimer(5000, onIdle))
    vi.advanceTimersByTime(5000)
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it('does not fire if a pointer event resets the timer before timeout', () => {
    const onIdle = vi.fn()
    renderHook(() => useIdleTimer(5000, onIdle))
    vi.advanceTimersByTime(4000)
    window.dispatchEvent(new PointerEvent('pointermove'))
    vi.advanceTimersByTime(4000)
    expect(onIdle).not.toHaveBeenCalled()
  })

  it('fires after full timeout following a reset event', () => {
    const onIdle = vi.fn()
    renderHook(() => useIdleTimer(5000, onIdle))
    vi.advanceTimersByTime(4000)
    window.dispatchEvent(new PointerEvent('pointerdown'))
    vi.advanceTimersByTime(5000)
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it('does not fire after unmount', () => {
    const onIdle = vi.fn()
    const { unmount } = renderHook(() => useIdleTimer(5000, onIdle))
    unmount()
    vi.advanceTimersByTime(10000)
    expect(onIdle).not.toHaveBeenCalled()
  })

  it('does not fire if a keydown event resets the timer before timeout', () => {
    const onIdle = vi.fn()
    renderHook(() => useIdleTimer(5000, onIdle))
    vi.advanceTimersByTime(4000)
    window.dispatchEvent(new KeyboardEvent('keydown'))
    vi.advanceTimersByTime(4000)
    expect(onIdle).not.toHaveBeenCalled()
  })
})
