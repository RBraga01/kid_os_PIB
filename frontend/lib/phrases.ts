export type PhraseTrigger =
  | 'boop'
  | 'eye'
  | 'forehead'
  | 'mouth'
  | 'cheek'
  | 'wake'
  | 'idle_warn'

const PHRASES: Readonly<Record<PhraseTrigger, readonly string[]>> = {
  boop: ['Ai!', 'Para com isso!', 'Fizeste-me rir!'],
  eye: ['Estou a ver-te!', 'Olá!', 'Viste alguma coisa?'],
  forehead: ['Estou a pensar...', 'Hmm...', 'Boa ideia!'],
  mouth: ['Haha!', 'Isso é engraçado!', 'Estou a rir!'],
  cheek: ['Estou com vergonha!', 'Uau...', 'Oh!'],
  wake: ['Estou aqui!', 'Olá de novo!', 'Acordei!'],
  idle_warn: ['Estou com sono...', 'Alguém aí?', 'Vou dormir...'],
}

export function getPhrase(trigger: PhraseTrigger): string {
  const list = PHRASES[trigger]
  return list[Math.floor(Math.random() * list.length)]
}
