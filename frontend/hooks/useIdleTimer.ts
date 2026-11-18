import { useEffect, useEffectEvent } from 'react'

export function useIdleTimer(timeout: number, onIdle: () => void): void {
  const notifyIdle = useEffectEvent(onIdle)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    const reset = () => {
      clearTimeout(timer)
      timer = setTimeout(notifyIdle, timeout)
    }

    reset()

    window.addEventListener('pointermove', reset)
    window.addEventListener('pointerdown', reset)
    window.addEventListener('keydown', reset)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointermove', reset)
      window.removeEventListener('pointerdown', reset)
      window.removeEventListener('keydown', reset)
    }
  }, [timeout])
}
