import { create } from 'zustand'

interface VoiceSettings {
  volume: number
  rate: number
  setVolume: (v: number) => void
  setRate: (r: number) => void
}

function loadNumber(key: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed = parseFloat(raw)
    return isNaN(parsed) ? fallback : parsed
  } catch {
    return fallback
  }
}

export const useVoiceSettings = create<VoiceSettings>((set) => ({
  volume: loadNumber('voice_volume', 0.8),
  rate: loadNumber('voice_rate', 0.85),
  setVolume: (volume) => {
    try { localStorage.setItem('voice_volume', String(volume)) } catch {}
    set({ volume })
  },
  setRate: (rate) => {
    try { localStorage.setItem('voice_rate', String(rate)) } catch {}
    set({ rate })
  },
}))
