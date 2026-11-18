import { type PhraseTrigger } from './phrases'
import { usePhrases } from '@/store/usePhrases'

const SEEDED_FILE_COUNT = 3

function getSeededPhraseFile(trigger: PhraseTrigger): string {
  const idx = Math.floor(Math.random() * SEEDED_FILE_COUNT)
  return `/audio/${trigger}_${idx}.wav`
}

export function getPhraseFile(trigger: PhraseTrigger): string {
  if (typeof window === 'undefined') return getSeededPhraseFile(trigger)
  const file = usePhrases.getState().getFile(trigger)
  return file ?? getSeededPhraseFile(trigger)
}
