import { describe, it, expect, beforeEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { usePersona } from '@/store/usePersona'

describe('usePersona', () => {
  beforeEach(() => {
    // Reset the store to clean state before each test
    usePersona.setState({ emotion: 'calmo', isAsleep: false })
  })

  it('starts with calmo emotion', () => {
    const { result } = renderHook(() => usePersona())
    expect(result.current.emotion).toBe('calmo')
  })

  it('isAsleep starts false', () => {
    const { result } = renderHook(() => usePersona())
    expect(result.current.isAsleep).toBe(false)
  })

  it('boop sets emotion to feliz', () => {
    const { result } = renderHook(() => usePersona())
    act(() => result.current.boop())
    expect(result.current.emotion).toBe('feliz')
  })

  it('idle sets isAsleep to true', () => {
    const { result } = renderHook(() => usePersona())
    act(() => result.current.idle())
    expect(result.current.isAsleep).toBe(true)
    expect(result.current.emotion).toBe('sonolento')
  })

  it('wake after idle resets to calmo', () => {
    const { result } = renderHook(() => usePersona())
    act(() => result.current.idle())
    act(() => result.current.wake())
    expect(result.current.isAsleep).toBe(false)
    expect(result.current.emotion).toBe('calmo')
  })
})
