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

export function promptAudio(id: number): string {
  return `/generic-audio/prompt_${id}.wav`
}
