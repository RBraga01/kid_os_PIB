export const UI_AUDIO = {
  coresPergunta:   '/generic-audio/ui_cores_pergunta.wav',
  animaisPergunta: '/generic-audio/ui_animais_pergunta.wav',
  memoria:         '/generic-audio/ui_memoria.wav',
  correto:         '/generic-audio/ui_correto.wav',
  contar: [
    '/generic-audio/ui_contar_1.wav',
    '/generic-audio/ui_contar_2.wav',
    '/generic-audio/ui_contar_3.wav',
    '/generic-audio/ui_contar_4.wav',
    '/generic-audio/ui_contar_5.wav',
  ] as const,
  testarVoz: '/generic-audio/ui_testar_voz.wav',
  parabens:  '/generic-audio/ui_parabens.wav',
} as const

const PICKER_AUDIO: Record<string, string> = {
  colours:          '/generic-audio/ui_picker_cores.wav',
  animals:          '/generic-audio/ui_picker_animais.wav',
  'bubble-pop':     '/generic-audio/ui_picker_bolhas.wav',
  'memory-cards':   '/generic-audio/ui_picker_memoria.wav',
  counting:         '/generic-audio/ui_picker_contar.wav',
}

export function pickerAudio(screen: string): string | undefined {
  return PICKER_AUDIO[screen]
}

export const PROMPT_AUDIO_MAP: Readonly<Record<string, string>> = {
  'Vai buscar algo azul que encontres em casa!':         '/generic-audio/prompt_0.wav',
  'Vamos desenhar juntos! Pega numa folha e num lápis!': '/generic-audio/prompt_1.wav',
  'Consegues encontrar algo redondo pela casa?':         '/generic-audio/prompt_2.wav',
  'Vai ver o que está fora da janela!':                  '/generic-audio/prompt_3.wav',
  'Podes ir saltar cinco vezes?':                        '/generic-audio/prompt_4.wav',
  'Vai abraçar alguém da família!':                      '/generic-audio/prompt_5.wav',
  'Consegues encontrar um livro preferido?':             '/generic-audio/prompt_6.wav',
  'Vamos construir algo com blocos ou caixas!':          '/generic-audio/prompt_7.wav',
}
