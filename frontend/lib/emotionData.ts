export type Emotion = 'calmo' | 'feliz' | 'triste' | 'animado' | 'sonolento' | 'zangado'

export const MOUTH_IDS = [
  'mCalm', 'mHappy', 'mSad', 'mExcited', 'mSleepy', 'mAngry',
] as const

export type MouthId = typeof MOUTH_IDS[number]

export interface EmotionConfig {
  readonly fill: string
  readonly cheekOpacity: number
  readonly eyeScaleY: number
  readonly browL: string
  readonly browR: string
  readonly mouth: MouthId
  readonly showZ: boolean
}

export const EMOTION_DATA: Record<Emotion, EmotionConfig> = {
  calmo: {
    fill: 'oklch(88% 0.10 76)',
    cheekOpacity: 0.30,
    eyeScaleY: 0.92,
    browL: 'M 286,118 Q 332,104 376,114',
    browR: 'M 648,114 Q 692,104 738,118',
    mouth: 'mCalm',
    showZ: false,
  },
  feliz: {
    fill: 'oklch(90% 0.13 78)',
    cheekOpacity: 0.58,
    eyeScaleY: 0.72,
    browL: 'M 286,106 Q 332,92 376,102',
    browR: 'M 648,102 Q 692,92 738,106',
    mouth: 'mHappy',
    showZ: false,
  },
  triste: {
    fill: 'oklch(80% 0.04 295)',
    cheekOpacity: 0.08,
    eyeScaleY: 0.88,
    browL: 'M 286,126 Q 332,116 376,110',
    browR: 'M 648,110 Q 692,116 738,126',
    mouth: 'mSad',
    showZ: false,
  },
  animado: {
    fill: 'oklch(91% 0.16 82)',
    cheekOpacity: 0.70,
    eyeScaleY: 1.18,
    browL: 'M 286,96 Q 332,80 376,90',
    browR: 'M 648,90 Q 692,80 738,96',
    mouth: 'mExcited',
    showZ: false,
  },
  sonolento: {
    fill: 'oklch(82% 0.05 225)',
    cheekOpacity: 0.10,
    eyeScaleY: 0.14,
    browL: 'M 286,132 Q 332,124 376,129',
    browR: 'M 648,129 Q 692,124 738,132',
    mouth: 'mSleepy',
    showZ: true,
  },
  zangado: {
    fill: 'oklch(76% 0.17 44)',
    cheekOpacity: 0.06,
    eyeScaleY: 0.80,
    browL: 'M 286,106 Q 332,120 376,140',
    browR: 'M 648,140 Q 692,120 738,106',
    mouth: 'mAngry',
    showZ: false,
  },
} as const
