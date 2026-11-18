import { describe, it, expect } from 'vitest'
import { getPhraseFile } from '@/lib/audioFiles'
import { type PhraseTrigger } from '@/lib/phrases'

const ALL_TRIGGERS: PhraseTrigger[] = [
  'boop',
  'eye',
  'forehead',
  'mouth',
  'cheek',
  'wake',
  'idle_warn',
]

describe('getPhraseFile', () => {
  it('returns a /generic-audio/ path for every trigger', () => {
    for (const trigger of ALL_TRIGGERS) {
      const file = getPhraseFile(trigger)
      expect(file).toMatch(/^\/generic-audio\/.+\.wav$/)
    }
  })

  it('includes the trigger name in the path', () => {
    for (const trigger of ALL_TRIGGERS) {
      expect(getPhraseFile(trigger)).toContain(trigger)
    }
  })

  it('returns index 0, 1, or 2 only', () => {
    for (const trigger of ALL_TRIGGERS) {
      for (let i = 0; i < 20; i++) {
        const file = getPhraseFile(trigger)
        expect(file).toMatch(new RegExp(`/generic-audio/${trigger}_[012]\\.wav`))
      }
    }
  })

  it('picks randomly over 30 calls', () => {
    const files = new Set<string>()
    for (let i = 0; i < 30; i++) files.add(getPhraseFile('boop'))
    expect(files.size).toBeGreaterThan(1)
  })
})
