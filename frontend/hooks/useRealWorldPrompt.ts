import { useState, useRef, useCallback, useEffect } from 'react'
import { getPromptText, getRandomPromptId } from '@/lib/realWorldPrompts'
import { logPrompt } from '@/lib/api'
import { useLanguage } from '@/store/useLanguage'

interface Options {
  midSessionMs?: number
}

interface RealWorldPromptHook {
  prompt: string | null
  promptId: number | null
  showPrompt: () => void
  accept: () => Promise<void>
  dismiss: () => Promise<void>
}

export function useRealWorldPrompt(options: Options = {}): RealWorldPromptHook {
  const { midSessionMs = 15 * 60 * 1000 } = options
  const language = useLanguage((state) => state.language)
  const [promptId, setPromptId] = useState<number | null>(null)
  const currentPromptRef = useRef<number | null>(null)

  const showPrompt = useCallback(() => {
    const p = getRandomPromptId()
    currentPromptRef.current = p
    setPromptId(p)
  }, [])

  const finish = useCallback(async (accepted: boolean) => {
    const id = currentPromptRef.current
    if (id === null) return
    currentPromptRef.current = null
    setPromptId(null)
    await logPrompt(id, accepted)
  }, [])
  const accept = useCallback(() => finish(true), [finish])
  const dismiss = useCallback(() => finish(false), [finish])

  useEffect(() => {
    const timer = setInterval(showPrompt, midSessionMs)
    return () => clearInterval(timer)
  }, [midSessionMs, showPrompt])

  const prompt = promptId === null ? null : getPromptText(promptId, language)
  return { prompt, promptId, showPrompt, accept, dismiss }
}
