import { render, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import FaceScreen from '@/components/face/FaceScreen'
import { usePersona } from '@/store/usePersona'

// vi.mock is hoisted above variable declarations — use vi.hoisted to share the ref
const { mockPlay } = vi.hoisted(() => ({ mockPlay: vi.fn() }))

vi.mock('@/hooks/useAudio', () => ({
  useAudio: () => ({ play: mockPlay }),
}))

describe('FaceScreen', () => {
  beforeEach(() => {
    mockPlay.mockClear()
    vi.useFakeTimers()
    usePersona.setState({ emotion: 'calmo', isAsleep: false })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('renders the SVG face', () => {
    const { container } = render(<FaceScreen />)
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('renders all mouth elements', () => {
    const { container } = render(<FaceScreen />)
    expect(container.querySelector('#mCalm')).toBeInTheDocument()
    expect(container.querySelector('#mHappy')).toBeInTheDocument()
    expect(container.querySelector('#mSad')).toBeInTheDocument()
    expect(container.querySelector('#mExcited')).toBeInTheDocument()
    expect(container.querySelector('#mSleepy')).toBeInTheDocument()
    expect(container.querySelector('#mAngry')).toBeInTheDocument()
  })

  it('renders left and right eye groups', () => {
    const { container } = render(<FaceScreen />)
    expect(container.querySelector('#eyeL')).toBeInTheDocument()
    expect(container.querySelector('#eyeR')).toBeInTheDocument()
  })

  it('renders sleepyZs group', () => {
    const { container } = render(<FaceScreen />)
    expect(container.querySelector('#sleepyZs')).toBeInTheDocument()
  })

  it('renders touch zones', () => {
    const { container } = render(<FaceScreen />)
    expect(container.querySelector('[data-testid="touch-zones"]')).toBeInTheDocument()
  })

  it('tapping nose while awake sets emotion to feliz and calls speak', () => {
    const { container } = render(<FaceScreen />)
    const nose = container.querySelector('[data-zone="nose"]')!
    act(() => { fireEvent.pointerDown(nose) })
    expect(usePersona.getState().emotion).toBe('feliz')
    expect(mockPlay).toHaveBeenCalledTimes(1)
    act(() => { vi.advanceTimersByTime(1500) })
    expect(usePersona.getState().emotion).toBe('calmo')
  })

  it('tapping nose while sleeping wakes the machine and calls speak', () => {
    usePersona.setState({ emotion: 'sonolento', isAsleep: true })
    const { container } = render(<FaceScreen />)
    const nose = container.querySelector('[data-zone="nose"]')!
    act(() => { fireEvent.pointerDown(nose) })
    expect(usePersona.getState().isAsleep).toBe(false)
    expect(mockPlay).toHaveBeenCalledTimes(1)
    expect(usePersona.getState().emotion).toBe('feliz')
    act(() => { vi.advanceTimersByTime(1500) })
    expect(usePersona.getState().emotion).toBe('calmo')
  })

  it('after 60 s idle the machine is sleeping', () => {
    render(<FaceScreen />)
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(usePersona.getState().isAsleep).toBe(true)
  })

  it('after 50 s idle speaks the idle_warn phrase', () => {
    render(<FaceScreen />)
    act(() => { vi.advanceTimersByTime(50_000) })
    expect(mockPlay).toHaveBeenCalledTimes(1)
  })

  it('swipe right cycles emotion forward', () => {
    act(() => { usePersona.getState().wake() })
    usePersona.setState({ emotion: 'calmo', isAsleep: false })
    const { container } = render(<FaceScreen />)
    const wrapper = container.firstElementChild!
    act(() => {
      fireEvent.pointerDown(wrapper, { clientX: 0 })
      fireEvent.pointerUp(wrapper, { clientX: 100 })
    })
    expect(usePersona.getState().emotion).toBe('feliz')
  })

  it('swipe delta under 80px does not change emotion', () => {
    act(() => { usePersona.getState().wake() })
    usePersona.setState({ emotion: 'calmo', isAsleep: false })
    const { container } = render(<FaceScreen />)
    const wrapper = container.firstElementChild!
    act(() => {
      fireEvent.pointerDown(wrapper, { clientX: 0 })
      fireEvent.pointerUp(wrapper, { clientX: 50 })
    })
    expect(usePersona.getState().emotion).toBe('calmo')
  })
})
