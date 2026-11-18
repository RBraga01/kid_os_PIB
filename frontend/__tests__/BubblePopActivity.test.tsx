import { render, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import BubblePopActivity from '@/components/activities/BubblePopActivity'
import { logActivity } from '@/lib/api'

vi.mock('@/lib/api', () => ({
  logActivity: vi.fn().mockResolvedValue(undefined),
}))

describe('BubblePopActivity', () => {
  it('renders bubbles', () => {
    const { getAllByTestId } = render(<BubblePopActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    expect(getAllByTestId(/^bubble-/).length).toBeGreaterThan(0)
  })

  it('shows pop count', () => {
    const { getByTestId } = render(<BubblePopActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    expect(getByTestId('pop-count')).toHaveTextContent('0/10')
  })

  it('increments count on bubble tap', () => {
    const { getAllByTestId, getByTestId } = render(<BubblePopActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    const bubble = getAllByTestId(/^bubble-/)[0]
    fireEvent.pointerDown(bubble)
    expect(getByTestId('pop-count')).toHaveTextContent('1/10')
  })

  it('calls onComplete after 10 pops', async () => {
    const onComplete = vi.fn()
    const { getAllByTestId } = render(<BubblePopActivity onComplete={onComplete} onBack={vi.fn()} />)

    for (let i = 0; i < 10; i++) {
      const bubbles = getAllByTestId(/^bubble-/)
      await act(async () => {
        fireEvent.pointerDown(bubbles[0])
      })
    }

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ activity: 'bubble-pop', completed: true }),
    )
  })
})
