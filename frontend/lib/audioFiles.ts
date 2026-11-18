import { type PhraseTrigger } from './phrases'
const SEEDED_FILE_COUNT = 3

export function getPhraseFile(trigger: PhraseTrigger): string {
  const idx = Math.floor(Math.random() * SEEDED_FILE_COUNT)
  return `/generic-audio/${trigger}_${idx}.wav`
}
