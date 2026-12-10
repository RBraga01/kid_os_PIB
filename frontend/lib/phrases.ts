import voiceCatalog from './voiceCatalog.json'
import type { Language } from './language'

export type PhraseTrigger =
  | 'boop'
  | 'eye'
  | 'forehead'
  | 'mouth'
  | 'cheek'
  | 'wake'
  | 'idle_warn'

export function getPhrase(trigger: PhraseTrigger, language: Language = 'pt-PT'): string {
  const variants = [0, 1, 2] as const
  const variant = variants[Math.floor(Math.random() * variants.length)]
  return voiceCatalog[language][`${trigger}_${variant}`]
}
