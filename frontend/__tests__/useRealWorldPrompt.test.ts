import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useRealWorldPrompt } from '@/hooks/useRealWorldPrompt'
import { useLanguage } from '@/store/useLanguage'
import { getPromptText } from '@/lib/realWorldPrompts'

vi.mock('@/lib/api', () => ({
  logPrompt: vi.fn().mockResolvedValue(undefined),
}))

describe('useRealWorldPrompt', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => {
    useLanguage.getState().setLanguage('pt-PT')
    vi.useRealTimers()
  })

  it('starts with no active prompt', () => {
    const { result } = renderHook(() => useRealWorldPrompt())
    expect(result.current.prompt).toBeNull()
  })

  it('showPrompt sets a prompt text', () => {
    const { result } = renderHook(() => useRealWorldPrompt())
    act(() => result.current.showPrompt())
    expect(result.current.prompt).not.toBeNull()
    expect(typeof result.current.prompt).toBe('string')
  })

  it('accept logs and clears the prompt', async () => {
    const { result } = renderHook(() => useRealWorldPrompt())
    act(() => result.current.showPrompt())
    const { logPrompt } = await import('@/lib/api')
    await act(async () => result.current.accept())
    expect(logPrompt).toHaveBeenCalledWith(expect.any(Number), true)
    expect(result.current.prompt).toBeNull()
  })

  it('translates an active offline suggestion and logs its original ID', async () => {
    const { result } = renderHook(() => useRealWorldPrompt())
    act(() => result.current.showPrompt())
    const id = result.current.promptId!
    expect(result.current.prompt).toBe(getPromptText(id, 'pt-PT'))
    act(() => useLanguage.getState().setLanguage('en'))
    expect(result.current.prompt).toBe(getPromptText(id, 'en'))
    const { logPrompt } = await import('@/lib/api')
    await act(async () => result.current.accept())
    expect(logPrompt).toHaveBeenLastCalledWith(id, true)
  })

  it('dismiss logs and clears the prompt', async () => {
    const { result } = renderHook(() => useRealWorldPrompt())
    act(() => result.current.showPrompt())
    const { logPrompt } = await import('@/lib/api')
    await act(async () => result.current.dismiss())
    expect(logPrompt).toHaveBeenCalledWith(expect.any(Number), false)
    expect(result.current.prompt).toBeNull()
  })

  it('fires showPrompt after midSessionMs', () => {
    const { result } = renderHook(() =>
      useRealWorldPrompt({ midSessionMs: 15 * 60 * 1000 }),
    )
    expect(result.current.prompt).toBeNull()
    act(() => { vi.advanceTimersByTime(15 * 60 * 1000) })
    expect(result.current.prompt).not.toBeNull()
  })
})
