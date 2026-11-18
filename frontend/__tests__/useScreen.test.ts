import { describe, it, expect, beforeEach } from 'vitest'
import { useScreen } from '@/store/useScreen'

describe('useScreen', () => {
  beforeEach(() => {
    useScreen.setState({ screen: 'face' })
  })

  it('starts on face screen', () => {
    expect(useScreen.getState().screen).toBe('face')
  })

  it('transitions to activity-picker', () => {
    useScreen.getState().setScreen('activity-picker')
    expect(useScreen.getState().screen).toBe('activity-picker')
  })

  it('transitions to colours activity', () => {
    useScreen.getState().setScreen('colours')
    expect(useScreen.getState().screen).toBe('colours')
  })

  it('returns to face', () => {
    useScreen.getState().setScreen('colours')
    useScreen.getState().setScreen('face')
    expect(useScreen.getState().screen).toBe('face')
  })
})
