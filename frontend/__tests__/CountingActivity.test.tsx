import { render, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import CountingActivity from '@/components/activities/CountingActivity'
import { logActivity } from '@/lib/api'

vi.mock('@/lib/api', () => ({
  logActivity: vi.fn().mockResolvedValue(undefined),
}))

describe('CountingActivity', () => {
  it('renders dot count between 1 and 5', () => {
    const { getByTestId } = render(<CountingActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    const dots = getByTestId('dot-area')
    const count = parseInt(dots.getAttribute('data-count')!)
    expect(count).toBeGreaterThanOrEqual(1)
    expect(count).toBeLessThanOrEqual(5)
  })

  it('renders 5 number buttons', () => {
    const { getAllByTestId } = render(<CountingActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    expect(getAllByTestId(/^number-btn-/).length).toBe(5)
  })

  it('calls onComplete after 5 correct answers', async () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()
    const { getByTestId, getAllByTestId } = render(<CountingActivity onComplete={onComplete} onBack={vi.fn()} />)

    for (let i = 0; i < 5; i++) {
      const dotArea = getByTestId('dot-area')
      const count = dotArea.getAttribute('data-count')!
      const btn = getAllByTestId(/^number-btn-/).find(
        (el) => el.getAttribute('data-number') === count,
      )!
      await act(async () => {
        fireEvent.click(btn)
        vi.runAllTimers()
      })
    }

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(logActivity).toHaveBeenCalledWith(
      expect.objectContaining({ activity: 'counting', completed: true }),
    )
    vi.useRealTimers()
  })
})
