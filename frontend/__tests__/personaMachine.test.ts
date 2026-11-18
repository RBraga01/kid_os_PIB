import { createActor } from 'xstate'
import { describe, it, expect } from 'vitest'
import { personaMachine } from '@/lib/personaMachine'

describe('personaMachine', () => {
  it('starts awake with calmo emotion', () => {
    const actor = createActor(personaMachine)
    actor.start()
    expect(actor.getSnapshot().matches('awake')).toBe(true)
    expect(actor.getSnapshot().context.emotion).toBe('calmo')
    actor.stop()
  })

  it('SET_EMOTION changes emotion while awake', () => {
    const actor = createActor(personaMachine)
    actor.start()
    actor.send({ type: 'SET_EMOTION', emotion: 'feliz' })
    expect(actor.getSnapshot().context.emotion).toBe('feliz')
    actor.stop()
  })

  it('BOOP sets emotion to feliz', () => {
    const actor = createActor(personaMachine)
    actor.start()
    actor.send({ type: 'BOOP' })
    expect(actor.getSnapshot().context.emotion).toBe('feliz')
    actor.stop()
  })

  it('IDLE transitions to sleeping with sonolento', () => {
    const actor = createActor(personaMachine)
    actor.start()
    actor.send({ type: 'IDLE' })
    expect(actor.getSnapshot().matches('sleeping')).toBe(true)
    expect(actor.getSnapshot().context.emotion).toBe('sonolento')
    actor.stop()
  })

  it('WAKE from sleeping returns awake with calmo', () => {
    const actor = createActor(personaMachine)
    actor.start()
    actor.send({ type: 'IDLE' })
    actor.send({ type: 'WAKE' })
    expect(actor.getSnapshot().matches('awake')).toBe(true)
    expect(actor.getSnapshot().context.emotion).toBe('calmo')
    actor.stop()
  })

  it('BOOP from sleeping transitions to awake with feliz', () => {
    const actor = createActor(personaMachine)
    actor.start()
    actor.send({ type: 'IDLE' })
    actor.send({ type: 'BOOP' })
    expect(actor.getSnapshot().matches('awake')).toBe(true)
    expect(actor.getSnapshot().context.emotion).toBe('feliz')
    actor.stop()
  })

  it('SET_EMOTION does nothing while sleeping', () => {
    const actor = createActor(personaMachine)
    actor.start()
    actor.send({ type: 'IDLE' })
    actor.send({ type: 'SET_EMOTION', emotion: 'animado' })
    expect(actor.getSnapshot().context.emotion).toBe('sonolento')
    actor.stop()
  })
})
