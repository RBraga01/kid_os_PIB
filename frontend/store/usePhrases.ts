'use client'

import { create } from 'zustand'
import { fetchPlaybackPhrases, type PlaybackPhrase } from '@/lib/api'
import { type PhraseTrigger } from '@/lib/phrases'

interface PhrasesState {
  phrases: Record<string, PlaybackPhrase[]>
  loaded: boolean
  load: () => Promise<void>
  refresh: () => Promise<void>
  getFile: (trigger: PhraseTrigger) => string | null
}

export const usePhrases = create<PhrasesState>((set, get) => ({
  phrases: {},
  loaded: false,

  load: async () => {
    if (get().loaded) return
    const data = await fetchPlaybackPhrases()
    if (data) set({ phrases: data, loaded: true })
  },

  refresh: async () => {
    const data = await fetchPlaybackPhrases()
    if (data) set({ phrases: data })
  },

  getFile: (trigger) => {
    const list = get().phrases[trigger] ?? []
    if (!list.length) return null
    const item = list[Math.floor(Math.random() * list.length)]
    return `/audio/${item.wav_file}`
  },
}))
