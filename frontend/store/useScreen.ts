import { create } from 'zustand'

export type Screen =
  | 'face'
  | 'activity-picker'
  | 'colours'
  | 'animals'
  | 'bubble-pop'
  | 'memory-cards'
  | 'counting'
  | 'pin-entry'
  | 'parent-dashboard'

interface ScreenState {
  screen: Screen
  setScreen: (screen: Screen) => void
}

export const useScreen = create<ScreenState>((set) => ({
  screen: 'face',
  setScreen: (screen) => set({ screen }),
}))
