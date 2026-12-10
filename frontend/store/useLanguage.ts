import { create } from 'zustand'
import { isLanguage, messages, type Language } from '@/lib/language'

interface LanguageState {
  language: Language
  restored: boolean
  restoreLanguage: () => void
  setLanguage: (language: Language) => void
}

const storageKey = 'kidos-language'
const defaultLanguage: Language = 'pt-PT'

function readLanguage(): Language {
  try {
    const saved = localStorage.getItem(storageKey)
    if (isLanguage(saved)) return saved
  } catch {
    // The kiosk can still run when browser storage is unavailable.
  }
  return defaultLanguage
}

function updateDocumentLanguage(language: Language) {
  if (typeof document !== 'undefined') document.documentElement.lang = language
}

export const useLanguage = create<LanguageState>((set) => ({
  language: defaultLanguage,
  restored: false,
  restoreLanguage: () => {
    const language = readLanguage()
    updateDocumentLanguage(language)
    set({ language, restored: true })
  },
  setLanguage: (language) => {
    try {
      localStorage.setItem(storageKey, language)
    } catch {
      // Keep the new language for this session.
    }
    updateDocumentLanguage(language)
    set({ language })
  },
}))

export function useCopy() {
  return useLanguage((state) => messages[state.language])
}
