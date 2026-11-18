import { describe, it, expect } from 'vitest'
import { getRandomPrompt, ALL_PROMPTS } from '@/lib/realWorldPrompts'

describe('realWorldPrompts', () => {
  it('exports at least 5 prompts', () => {
    expect(ALL_PROMPTS.length).toBeGreaterThanOrEqual(5)
  })

  it('getRandomPrompt returns a non-empty string', () => {
    const prompt = getRandomPrompt()
    expect(typeof prompt).toBe('string')
    expect(prompt.length).toBeGreaterThan(0)
  })

  it('getRandomPrompt picks from ALL_PROMPTS', () => {
    for (let i = 0; i < 30; i++) {
      expect(ALL_PROMPTS).toContain(getRandomPrompt())
    }
  })

  it('picks randomly over 30 calls', () => {
    const picked = new Set<string>()
    for (let i = 0; i < 30; i++) picked.add(getRandomPrompt())
    expect(picked.size).toBeGreaterThan(1)
  })
})
