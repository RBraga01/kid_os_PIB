import { afterEach, describe, expect, it } from 'vitest'
import { useLanguage } from '@/store/useLanguage'

describe('kiosk language', () => {
  afterEach(() => {
    localStorage.clear()
    useLanguage.getState().restoreLanguage()
  })

  it('defaults to European Portuguese on a fresh profile or with an unknown preference', () => {
    for (const value of [null, 'fr']) {
      localStorage.clear()
      if (value) localStorage.setItem('kidos-language', value)
      useLanguage.getState().restoreLanguage()
      expect(useLanguage.getState().language).toBe('pt-PT')
      expect(document.documentElement.lang).toBe('pt-PT')
    }
  })

  it('restores English from the same browser profile and updates the document language', () => {
    const { setLanguage, restoreLanguage } = useLanguage.getState()
    setLanguage('en')
    expect(localStorage.getItem('kidos-language')).toBe('en')
    useLanguage.setState({ language: 'pt-PT', restored: false })
    restoreLanguage()
    expect(useLanguage.getState()).toMatchObject({ language: 'en', restored: true })
    expect(document.documentElement.lang).toBe('en')
  })
})
