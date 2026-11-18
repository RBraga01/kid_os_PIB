import { render, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import AnimalsActivity from '@/components/activities/AnimalsActivity'

const mockPlay = vi.fn()
vi.mock('@/hooks/useAudio', () => ({ useAudio: () => ({ play: mockPlay }) }))
vi.mock('@/lib/api', () => ({
  logActivity: vi.fn().mockResolvedValue(undefined),
}))

describe('AnimalsActivity', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockPlay.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders 4 animal name options', () => {
    const { getAllByTestId } = render(<AnimalsActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    expect(getAllByTestId(/^animal-option-/).length).toBe(4)
  })

  it('plays audio on mount', () => {
    render(<AnimalsActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    expect(mockPlay).toHaveBeenCalledTimes(1)
  })

  it('plays audio again on replay button', () => {
    const { getByTestId } = render(<AnimalsActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    mockPlay.mockClear()
    fireEvent.click(getByTestId('replay-audio'))
    expect(mockPlay).toHaveBeenCalledTimes(1)
  })

  it('calls onComplete after 5 correct answers', async () => {
    const onComplete = vi.fn()
    const { getAllByTestId, getByTestId } = render(<AnimalsActivity onComplete={onComplete} onBack={vi.fn()} />)

    for (let i = 0; i < 5; i++) {
      const question = getByTestId('animal-question')
      const targetName = question.getAttribute('data-answer')!
      const btn = getAllByTestId(/^animal-option-/).find(
        (el) => el.getAttribute('data-animal-name') === targetName,
      )!
      await act(async () => {
        fireEvent.click(btn)
        vi.runAllTimers()
      })
    }

    expect(onComplete).toHaveBeenCalledTimes(1)
  })
})
