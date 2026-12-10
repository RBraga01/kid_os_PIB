export interface Colour {
  name: string
  englishName: string
  hex: string
}

export const COLOURS: readonly Colour[] = [
  { name: 'Vermelho', englishName: 'Red', hex: '#ef4444' },
  { name: 'Azul', englishName: 'Blue', hex: '#3b82f6' },
  { name: 'Verde', englishName: 'Green', hex: '#22c55e' },
  { name: 'Amarelo', englishName: 'Yellow', hex: '#eab308' },
  { name: 'Laranja', englishName: 'Orange', hex: '#f97316' },
  { name: 'Roxo', englishName: 'Purple', hex: '#a855f7' },
]

export interface Animal {
  name: string
  englishName: string
  emoji: string
  audioFile: string
}

export const ANIMALS: readonly Animal[] = [
  { name: 'Cão', englishName: 'Dog', emoji: '🐕', audioFile: '/generic-audio/animal_cao.wav' },
  { name: 'Gato', englishName: 'Cat', emoji: '🐱', audioFile: '/generic-audio/animal_gato.wav' },
  { name: 'Pato', englishName: 'Duck', emoji: '🦆', audioFile: '/generic-audio/animal_pato.wav' },
  { name: 'Vaca', englishName: 'Cow', emoji: '🐄', audioFile: '/generic-audio/animal_vaca.wav' },
  { name: 'Porco', englishName: 'Pig', emoji: '🐷', audioFile: '/generic-audio/animal_porco.wav' },
  { name: 'Peixe', englishName: 'Fish', emoji: '🐟', audioFile: '/generic-audio/animal_peixe.wav' },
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
