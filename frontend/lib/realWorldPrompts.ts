import voiceCatalog from './voiceCatalog.json'
import type { Language } from './language'

// Keep the order stable. The local API stores the numeric suggestion ID.
const promptKeys = ['prompt_0', 'prompt_1', 'prompt_2', 'prompt_3', 'prompt_4', 'prompt_5', 'prompt_6', 'prompt_7'] as const

export const ALL_PROMPTS = promptKeys.map((key) => voiceCatalog['pt-PT'][key])

export function getPromptText(id: number, language: Language): string {
  return voiceCatalog[language][promptKeys[id]]
}

export function getRandomPromptId(): number {
  return Math.floor(Math.random() * promptKeys.length)
}

export function getRandomPrompt(language: Language = 'pt-PT'): string {
  return getPromptText(getRandomPromptId(), language)
}
