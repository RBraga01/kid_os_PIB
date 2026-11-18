export const ALL_PROMPTS: readonly string[] = [
  'Vai buscar algo azul que encontres em casa!',
  'Vamos desenhar juntos! Pega numa folha e num lápis!',
  'Consegues encontrar algo redondo pela casa?',
  'Vai ver o que está fora da janela!',
  'Podes ir saltar cinco vezes?',
  'Vai abraçar alguém da família!',
  'Consegues encontrar um livro preferido?',
  'Vamos construir algo com blocos ou caixas!',
] as const

export function getRandomPrompt(): string {
  return ALL_PROMPTS[Math.floor(Math.random() * ALL_PROMPTS.length)]
}
