import { render, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ColoursActivity from '@/components/activities/ColoursActivity'

vi.mock('@/lib/api', () => ({
  logActivity: vi.fn().mockResolvedValue(undefined),
}))

describe('ColoursActivity', () => {
  it('renders a colour question', () => {
    const { getByTestId } = render(<ColoursActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    expect(getByTestId('colour-question')).toBeInTheDocument()
  })

  it('renders 4 colour option buttons', () => {
    const { getAllByTestId } = render(<ColoursActivity onComplete={vi.fn()} onBack={vi.fn()} />)
    expect(getAllByTestId(/^colour-option-/).length).toBe(4)
  })

  it('calls onComplete after 5 correct answers', async () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()
    const { getAllByTestId, getByTestId } = render(<ColoursActivity onComplete={onComplete} onBack={vi.fn()} />)

    for (let i = 0; i < 5; i++) {
      const question = getByTestId('colour-question')
      const targetName = question.getAttribute('data-answer')!
      const btn = getAllByTestId(/^colour-option-/).find(
        (el) => el.getAttribute('data-colour-name') === targetName,
      )!
      await act(async () => {
        fireEvent.click(btn)
        await vi.runAllTimersAsync()
      })
    }

    expect(onComplete).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })
})
