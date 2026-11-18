import { render, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import TouchZones, { type ZoneName } from '@/components/face/TouchZones'

const ALL_ZONES: ZoneName[] = [
  'nose', 'eyeL', 'eyeR', 'forehead', 'mouth', 'cheekL', 'cheekR',
]

function renderZones(onZone = vi.fn()) {
  // TouchZones renders SVG elements — must be wrapped in an <svg>
  const result = render(
    <svg>
      <TouchZones onZone={onZone} />
    </svg>,
  )
  return { ...result, onZone }
}

describe('TouchZones', () => {
  it('renders 7 hit areas', () => {
    const { container } = renderZones()
    expect(container.querySelectorAll('[data-zone]')).toHaveLength(7)
  })

  it.each(ALL_ZONES)('calls onZone("%s") on pointerDown', (zone) => {
    const { container, onZone } = renderZones()
    const el = container.querySelector(`[data-zone="${zone}"]`)!
    expect(el).toBeInTheDocument()
    fireEvent.pointerDown(el)
    expect(onZone).toHaveBeenCalledWith(zone)
  })

  it('does not leak zone name to additional calls (one call per tap)', () => {
    const { container, onZone } = renderZones()
    const el = container.querySelector('[data-zone="nose"]')!
    fireEvent.pointerDown(el)
    expect(onZone).toHaveBeenCalledTimes(1)
  })
})

describe('TouchZones — hold behavior', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('calls onZone immediately on pointerDown', () => {
    const onZone = vi.fn()
    render(
      <svg viewBox="0 0 1024 600">
        <TouchZones onZone={onZone} />
      </svg>,
    )
    const nose = document.querySelector('[data-zone="nose"]')!
    fireEvent.pointerDown(nose)
    expect(onZone).toHaveBeenCalledWith('nose')
  })

  it('calls onZoneHold after holdDurationMs when pointer is held', () => {
    const onZoneHold = vi.fn()
    render(
      <svg viewBox="0 0 1024 600">
        <TouchZones onZone={vi.fn()} onZoneHold={onZoneHold} holdDurationMs={2000} />
      </svg>,
    )
    const mouth = document.querySelector('[data-zone="mouth"]')!
    fireEvent.pointerDown(mouth)
    expect(onZoneHold).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onZoneHold).toHaveBeenCalledWith('mouth')
  })

  it('does NOT call onZoneHold if pointer is released before duration', () => {
    const onZoneHold = vi.fn()
    render(
      <svg viewBox="0 0 1024 600">
        <TouchZones onZone={vi.fn()} onZoneHold={onZoneHold} holdDurationMs={2000} />
      </svg>,
    )
    const mouth = document.querySelector('[data-zone="mouth"]')!
    fireEvent.pointerDown(mouth)
    fireEvent.pointerUp(mouth)
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onZoneHold).not.toHaveBeenCalled()
  })

  it('does not throw when onZoneHold is not provided', () => {
    render(
      <svg viewBox="0 0 1024 600">
        <TouchZones onZone={vi.fn()} />
      </svg>,
    )
    const mouth = document.querySelector('[data-zone="mouth"]')!
    expect(() => {
      fireEvent.pointerDown(mouth)
      act(() => {
        vi.advanceTimersByTime(3000)
      })
    }).not.toThrow()
  })
})
