import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAudio } from '@/hooks/useAudio'
import { useLanguage } from '@/store/useLanguage'

describe('useAudio', () => {
  let mockPlay: ReturnType<typeof vi.fn>
  let mockPause: ReturnType<typeof vi.fn>
  let AudioConstructor: typeof Audio
  let sources: string[]

  beforeEach(() => {
    sources = []
    mockPlay = vi.fn().mockResolvedValue(undefined)
    mockPause = vi.fn()
    AudioConstructor = window.Audio

    // Create a proper constructor that returns mock instances
    class MockAudio {
      play: ReturnType<typeof vi.fn>
      pause: ReturnType<typeof vi.fn>
      addEventListener = vi.fn()
      currentTime = 0
      src = ''

      constructor(src: string) {
        sources.push(src)
        this.src = src
        this.play = mockPlay
        this.pause = mockPause
      }
    }

    window.Audio = MockAudio as unknown as typeof Audio
  })

  afterEach(() => {
    useLanguage.getState().setLanguage('pt-PT')
    window.Audio = AudioConstructor
  })

  it('plays audio through the browser when server playback is unavailable', async () => {
    const { result } = renderHook(() => useAudio())
    act(() => result.current.play('/audio/boop_0.wav'))
    await vi.waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(1))
  })

  it('continues the activity if audio is missing or blocked', async () => {
    mockPlay.mockRejectedValueOnce(new Error('Audio could not be loaded'))
    const onEnded = vi.fn()
    const { result } = renderHook(() => useAudio())
    act(() => result.current.play('/audio/boop_0.wav', onEnded))
    await vi.waitFor(() => expect(onEnded).toHaveBeenCalledTimes(1))
  })

  it('stops Portuguese playback on a language change and never falls back to it', async () => {
    const { result } = renderHook(() => useAudio())
    const next = vi.fn()
    act(() => result.current.play('/generic-audio/boop_0.wav'))
    act(() => useLanguage.getState().setLanguage('en'))
    expect(mockPause).toHaveBeenCalled()
    mockPlay.mockRejectedValueOnce(new Error('English clip unavailable'))
    act(() => result.current.play('/generic-audio/ui_picker_cores.wav', next))
    await vi.waitFor(() => expect(next).toHaveBeenCalledOnce())
    expect(sources).toEqual(['/generic-audio/boop_0.wav', '/generic-audio/en/ui_picker_cores.wav'])
  })

  it('plays audio with the given src', async () => {
    const { result } = renderHook(() => useAudio())
    act(() => result.current.play('/audio/boop_0.wav'))
    await vi.waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(1))
    expect(mockPlay).toHaveBeenCalledTimes(1)
  })

  it('pauses previous audio before playing new one', async () => {
    const { result } = renderHook(() => useAudio())
    act(() => result.current.play('/audio/boop_0.wav'))
    await vi.waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(1))
    act(() => result.current.play('/audio/boop_1.wav'))
    await vi.waitFor(() => expect(mockPlay).toHaveBeenCalledTimes(2))
    expect(mockPause).toHaveBeenCalledTimes(1)
    expect(mockPlay).toHaveBeenCalledTimes(2)
  })

  it('does not throw when play is rejected (autoplay policy)', async () => {
    mockPlay.mockRejectedValue(new Error('NotAllowedError'))
    const { result } = renderHook(() => useAudio())
    await expect(
      act(() => result.current.play('/audio/boop_0.wav')),
    ).resolves.not.toThrow()
  })

  it('is a no-op when Audio constructor is undefined', () => {
    const original = window.Audio
    // @ts-expect-error simulate environment without Audio
    window.Audio = undefined
    try {
      const { result } = renderHook(() => useAudio())
      expect(() => act(() => result.current.play('/audio/boop_0.wav'))).not.toThrow()
      expect(mockPlay).not.toHaveBeenCalled()
    } finally {
      window.Audio = original
    }
  })
})
