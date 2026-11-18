export const UI_AUDIO = {
  coresPergunta:   '/audio/ui_cores_pergunta.wav',
  animaisPergunta: '/audio/ui_animais_pergunta.wav',
  memoria:         '/audio/ui_memoria.wav',
  correto:         '/audio/ui_correto.wav',
  contar: [
    '/audio/ui_contar_1.wav',
    '/audio/ui_contar_2.wav',
    '/audio/ui_contar_3.wav',
    '/audio/ui_contar_4.wav',
    '/audio/ui_contar_5.wav',
  ] as const,
  testarVoz: '/audio/ui_testar_voz.wav',
  parabens:  '/audio/ui_parabens.wav',
} as const

const PICKER_AUDIO: Record<string, string> = {
  colours:          '/audio/ui_picker_cores.wav',
  animals:          '/audio/ui_picker_animais.wav',
  'bubble-pop':     '/audio/ui_picker_bolhas.wav',
  'memory-cards':   '/audio/ui_picker_memoria.wav',
  counting:         '/audio/ui_picker_contar.wav',
}

export function pickerAudio(screen: string): string | undefined {
  return PICKER_AUDIO[screen]
}

export const PROMPT_AUDIO_MAP: Readonly<Record<string, string>> = {
  'Vai buscar algo azul que encontres em casa!':         '/audio/prompt_0.wav',
  'Vamos desenhar juntos! Pega numa folha e num lápis!': '/audio/prompt_1.wav',
  'Consegues encontrar algo redondo pela casa?':         '/audio/prompt_2.wav',
  'Vai ver o que está fora da janela!':                  '/audio/prompt_3.wav',
  'Podes ir saltar cinco vezes?':                        '/audio/prompt_4.wav',
  'Vai abraçar alguém da família!':                      '/audio/prompt_5.wav',
  'Consegues encontrar um livro preferido?':             '/audio/prompt_6.wav',
  'Vamos construir algo com blocos ou caixas!':          '/audio/prompt_7.wav',
}
