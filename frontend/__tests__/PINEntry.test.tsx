import { render, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import PINEntry from '@/components/gateway/PINEntry'

const { mockVerifyPin } = vi.hoisted(() => ({ mockVerifyPin: vi.fn() }))
vi.mock('@/lib/api', () => ({
  verifyPin: mockVerifyPin,
}))

describe('PINEntry', () => {
  beforeEach(() => {
    mockVerifyPin.mockClear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders 10 digit buttons (0–9)', () => {
    const { getAllByTestId } = render(<PINEntry onSuccess={vi.fn()} onCancel={vi.fn()} />)
    expect(getAllByTestId(/^digit-btn-/).length).toBe(10)
  })

  it('calls onSuccess when correct PIN entered', async () => {
    mockVerifyPin.mockResolvedValue(true)
    const onSuccess = vi.fn()
    const { getByTestId } = render(<PINEntry onSuccess={onSuccess} onCancel={vi.fn()} />)

    await act(async () => {
      fireEvent.click(getByTestId('digit-btn-1'))
      fireEvent.click(getByTestId('digit-btn-2'))
      fireEvent.click(getByTestId('digit-btn-3'))
      fireEvent.click(getByTestId('digit-btn-4'))
    })

    expect(onSuccess).toHaveBeenCalledTimes(1)
  })

  it('does NOT call onSuccess when wrong PIN entered', async () => {
    mockVerifyPin.mockResolvedValue(false)
    const onSuccess = vi.fn()
    const { getByTestId } = render(<PINEntry onSuccess={onSuccess} onCancel={vi.fn()} />)

    await act(async () => {
      fireEvent.click(getByTestId('digit-btn-0'))
      fireEvent.click(getByTestId('digit-btn-0'))
      fireEvent.click(getByTestId('digit-btn-0'))
      fireEvent.click(getByTestId('digit-btn-0'))
    })

    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('calls onCancel when cancel button clicked', () => {
    const onCancel = vi.fn()
    const { getByTestId } = render(<PINEntry onSuccess={vi.fn()} onCancel={onCancel} />)
    fireEvent.click(getByTestId('cancel-btn'))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})
