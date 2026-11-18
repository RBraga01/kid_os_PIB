import { create } from 'zustand'
import { createActor } from 'xstate'
import { personaMachine } from '@/lib/personaMachine'
import { type Emotion } from '@/lib/emotionData'

interface PersonaState {
  emotion: Emotion
  isAsleep: boolean
  setEmotion: (emotion: Emotion) => void
  boop: () => void
  idle: () => void
  wake: () => void
}

const actor = createActor(personaMachine)
actor.start()

export const usePersona = create<PersonaState>(() => ({
  emotion: 'calmo',
  isAsleep: false,
  setEmotion: (emotion) => actor.send({ type: 'SET_EMOTION', emotion }),
  boop: () => actor.send({ type: 'BOOP' }),
  idle: () => actor.send({ type: 'IDLE' }),
  wake: () => actor.send({ type: 'WAKE' }),
}))

actor.subscribe((snapshot) => {
  usePersona.setState({
    emotion: snapshot.context.emotion,
    isAsleep: snapshot.matches('sleeping'),
  })
})
