import { describe, it, expect } from 'vitest'
import { getPhrase, type PhraseTrigger } from '@/lib/phrases'

const ALL_TRIGGERS: PhraseTrigger[] = [
  'boop',
  'eye',
  'forehead',
  'mouth',
  'cheek',
  'wake',
  'idle_warn',
]

describe('getPhrase', () => {
  it.each(ALL_TRIGGERS)('returns a non-empty string for "%s"', (trigger) => {
    const phrase = getPhrase(trigger)
    expect(typeof phrase).toBe('string')
    expect(phrase.length).toBeGreaterThan(0)
  })

  it('returns varied results across calls (random pick)', () => {
    const results = new Set(Array.from({ length: 30 }, () => getPhrase('boop')))
    expect(results.size).toBeGreaterThan(1)
  })
})
