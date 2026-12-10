import { type PhraseTrigger } from './phrases'
import { type Language } from './language'
const SEEDED_FILE_COUNT = 3

const genericClip = /^\/generic-audio\/([a-z0-9_]+\.wav)$/

export function localizeAudio(src: string, language: Language): string {
  return language === 'en' ? src.replace(genericClip, '/generic-audio/en/$1') : src
}

export function getPhraseFile(trigger: PhraseTrigger): string {
  const idx = Math.floor(Math.random() * SEEDED_FILE_COUNT)
  return `/generic-audio/${trigger}_${idx}.wav`
}
