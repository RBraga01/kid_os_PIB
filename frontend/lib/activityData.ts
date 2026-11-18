export interface Colour {
  name: string
  hex: string
}

export const COLOURS: readonly Colour[] = [
  { name: 'Vermelho', hex: '#ef4444' },
  { name: 'Azul', hex: '#3b82f6' },
  { name: 'Verde', hex: '#22c55e' },
  { name: 'Amarelo', hex: '#eab308' },
  { name: 'Laranja', hex: '#f97316' },
  { name: 'Roxo', hex: '#a855f7' },
]

export interface Animal {
  name: string
  emoji: string
  audioFile: string
}

export const ANIMALS: readonly Animal[] = [
  { name: 'Cão', emoji: '🐕', audioFile: '/generic-audio/animal_cao.wav' },
  { name: 'Gato', emoji: '🐱', audioFile: '/generic-audio/animal_gato.wav' },
  { name: 'Pato', emoji: '🦆', audioFile: '/generic-audio/animal_pato.wav' },
  { name: 'Vaca', emoji: '🐄', audioFile: '/generic-audio/animal_vaca.wav' },
  { name: 'Porco', emoji: '🐷', audioFile: '/generic-audio/animal_porco.wav' },
  { name: 'Peixe', emoji: '🐟', audioFile: '/generic-audio/animal_peixe.wav' },
]

export const MEMORY_EMOJIS = ['🐕', '🐱', '🦆', '🐄'] as const

export function shuffle<T>(arr: readonly T[]): T[] {
  const shuffled = [...arr]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
