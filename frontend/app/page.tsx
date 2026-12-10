'use client'

import { useCallback, useEffect } from 'react'
import { useScreen } from '@/store/useScreen'
import { useLanguage } from '@/store/useLanguage'
import { useRealWorldPrompt } from '@/hooks/useRealWorldPrompt'
import FaceScreen from '@/components/face/FaceScreen'
import ActivityPicker from '@/components/activities/ActivityPicker'
import ColoursActivity from '@/components/activities/ColoursActivity'
import AnimalsActivity from '@/components/activities/AnimalsActivity'
import BubblePopActivity from '@/components/activities/BubblePopActivity'
import MemoryCardsActivity from '@/components/activities/MemoryCardsActivity'
import CountingActivity from '@/components/activities/CountingActivity'
import PINEntry from '@/components/gateway/PINEntry'
import ParentDashboard from '@/components/gateway/ParentDashboard'
import PromptOverlay from '@/components/prompts/PromptOverlay'

export default function Home() {
  const screen = useScreen((s) => s.screen)
  const setScreen = useScreen((s) => s.setScreen)
  const restored = useLanguage((state) => state.restored)
  const { prompt, promptId, showPrompt, accept, dismiss } = useRealWorldPrompt()
  const goFace = useCallback(() => setScreen('face'), [setScreen])

  useEffect(() => { useLanguage.getState().restoreLanguage() }, [])

  const onActivityComplete = useCallback(() => {
    showPrompt()
    setScreen('face')
  }, [showPrompt, setScreen])

  if (!restored) return null

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {screen === 'face' && <FaceScreen />}
      {screen === 'activity-picker' && (
        <ActivityPicker onSelect={setScreen} onBack={goFace} />
      )}
      {screen === 'colours' && <ColoursActivity onComplete={onActivityComplete} onBack={goFace} />}
      {screen === 'animals' && <AnimalsActivity onComplete={onActivityComplete} onBack={goFace} />}
      {screen === 'bubble-pop' && <BubblePopActivity onComplete={onActivityComplete} onBack={goFace} />}
      {screen === 'memory-cards' && <MemoryCardsActivity onComplete={onActivityComplete} onBack={goFace} />}
      {screen === 'counting' && <CountingActivity onComplete={onActivityComplete} onBack={goFace} />}
      {screen === 'pin-entry' && (
        <PINEntry
          onSuccess={() => setScreen('parent-dashboard')}
          onCancel={goFace}
        />
      )}
      {screen === 'parent-dashboard' && <ParentDashboard onClose={goFace} />}

      {prompt !== null && promptId !== null && (
        <PromptOverlay prompt={prompt} promptId={promptId} onAccept={accept} onDismiss={dismiss} />
      )}
    </div>
  )
}
