import { useState, useRef, useCallback, useEffect } from 'react'
import { getRandomPrompt } from '@/lib/realWorldPrompts'
import { logPrompt } from '@/lib/api'

interface Options {
  midSessionMs?: number
}

interface RealWorldPromptHook {
  prompt: string | null
  showPrompt: () => void
  accept: () => Promise<void>
  dismiss: () => Promise<void>
}

export function useRealWorldPrompt(options: Options = {}): RealWorldPromptHook {
  const { midSessionMs = 15 * 60 * 1000 } = options
  const [prompt, setPrompt] = useState<string | null>(null)
  const currentPromptRef = useRef<string | null>(null)

  const showPrompt = useCallback(() => {
    const p = getRandomPrompt()
    currentPromptRef.current = p
    setPrompt(p)
  }, [])

  const accept = useCallback(async () => {
    if (currentPromptRef.current) {
      await logPrompt(currentPromptRef.current, true)
      currentPromptRef.current = null
      setPrompt(null)
    }
  }, [])

  const dismiss = useCallback(async () => {
    if (currentPromptRef.current) {
      await logPrompt(currentPromptRef.current, false)
      currentPromptRef.current = null
      setPrompt(null)
    }
  }, [])

  useEffect(() => {
    const timer = setInterval(showPrompt, midSessionMs)
    return () => clearInterval(timer)
  }, [midSessionMs, showPrompt])

  return { prompt, showPrompt, accept, dismiss }
}
