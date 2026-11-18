import { setup, assign } from 'xstate'
import { type Emotion } from './emotionData'

type PersonaEvent =
  | { type: 'SET_EMOTION'; emotion: Emotion }
  | { type: 'BOOP' }
  | { type: 'IDLE' }
  | { type: 'WAKE' }

export const personaMachine = setup({
  types: {
    context: {} as { emotion: Emotion },
    events: {} as PersonaEvent,
  },
}).createMachine({
  id: 'persona',
  initial: 'awake',
  context: { emotion: 'calmo' },
  states: {
    awake: {
      on: {
        SET_EMOTION: {
          actions: assign({ emotion: ({ event }) => event.emotion }),
        },
        BOOP: {
          actions: assign({ emotion: (): Emotion => 'feliz' }),
        },
        IDLE: 'sleeping',
      },
    },
    sleeping: {
      entry: assign({ emotion: (): Emotion => 'sonolento' }),
      on: {
        WAKE: {
          target: 'awake',
          actions: assign({ emotion: (): Emotion => 'calmo' }),
        },
        BOOP: {
          target: 'awake',
          actions: assign({ emotion: (): Emotion => 'feliz' }),
        },
      },
    },
  },
})
