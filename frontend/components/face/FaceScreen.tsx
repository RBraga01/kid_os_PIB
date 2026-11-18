'use client'

import React, { useRef, useEffect, useCallback } from 'react'
import { usePersona } from '@/store/usePersona'
import { EMOTION_DATA, MOUTH_IDS, type Emotion, type MouthId } from '@/lib/emotionData'
import { useIdleTimer } from '@/hooks/useIdleTimer'
import { useAudio } from '@/hooks/useAudio'
import { getPhraseFile } from '@/lib/audioFiles'
import { type PhraseTrigger } from '@/lib/phrases'
import TouchZones, { type ZoneName } from '@/components/face/TouchZones'
import { useScreen } from '@/store/useScreen'
import { useGestureUnlock } from '@/hooks/useGestureUnlock'
import { logSession } from '@/lib/api'

const KEY_EMOTIONS: Record<string, Emotion> = {
  '1': 'calmo',
  '2': 'feliz',
  '3': 'triste',
  '4': 'animado',
  '5': 'sonolento',
  '6': 'zangado',
}

const EMOTIONS_ORDER: Emotion[] = [
  'calmo', 'feliz', 'triste', 'animado', 'sonolento', 'zangado',
]

const ZONE_EMOTION: Partial<Record<ZoneName, Emotion>> = {
  nose: 'feliz',
  forehead: 'animado',
  mouth: 'feliz',
  cheekL: 'calmo',
  cheekR: 'calmo',
}

const ZONE_PHRASE: Record<ZoneName, PhraseTrigger> = {
  nose: 'boop',
  eyeL: 'eye',
  eyeR: 'eye',
  forehead: 'forehead',
  mouth: 'mouth',
  cheekL: 'cheek',
  cheekR: 'cheek',
}

export default function FaceScreen() {
  const emotion = usePersona((s) => s.emotion)
  const isAsleep = usePersona((s) => s.isAsleep)
  const setEmotion = usePersona((s) => s.setEmotion)
  const idle = usePersona((s) => s.idle)
  const wake = usePersona((s) => s.wake)

  const { play } = useAudio()
  const setScreen = useScreen((s) => s.setScreen)

  const gestureUnlock = useGestureUnlock()

  useEffect(() => {
    if (gestureUnlock.state === 'unlocked') {
      gestureUnlock.reset()
      setScreen('pin-entry')
    }
  }, [gestureUnlock, setScreen])

  const sessionStartRef = useRef(0)
  useEffect(() => {
    sessionStartRef.current = Date.now()
  }, [])

  useIdleTimer(50_000, () => play(getPhraseFile('idle_warn')))
  useIdleTimer(60_000, () => {
    const duration = Math.round((Date.now() - sessionStartRef.current) / 1000)
    logSession(duration)
    sessionStartRef.current = Date.now()
    idle()
  })

  const faceBaseRef = useRef<SVGRectElement>(null)
  const cheekLRef = useRef<SVGCircleElement>(null)
  const cheekRRef = useRef<SVGCircleElement>(null)
  const eyeLRef = useRef<SVGGElement>(null)
  const eyeRRef = useRef<SVGGElement>(null)
  const browLRef = useRef<SVGPathElement>(null)
  const browRRef = useRef<SVGPathElement>(null)
  const sleepyZsRef = useRef<SVGGElement>(null)
  const mouthRefs = useRef<Partial<Record<MouthId, SVGElement>>>({})
  const pupilLRef = useRef<SVGCircleElement>(null)
  const pupilRRef = useRef<SVGCircleElement>(null)

  const swipeStartXRef = useRef<number | null>(null)
  const prevEmotionRef = useRef<Emotion>('calmo')
  const restoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const e = EMOTION_DATA[emotion]
    if (faceBaseRef.current) faceBaseRef.current.style.fill = e.fill
    if (cheekLRef.current) cheekLRef.current.style.opacity = String(e.cheekOpacity)
    if (cheekRRef.current) cheekRRef.current.style.opacity = String(e.cheekOpacity)
    if (eyeLRef.current) eyeLRef.current.style.transform = `scaleY(${e.eyeScaleY})`
    if (eyeRRef.current) eyeRRef.current.style.transform = `scaleY(${e.eyeScaleY})`
    if (browLRef.current) browLRef.current.setAttribute('d', e.browL)
    if (browRRef.current) browRRef.current.setAttribute('d', e.browR)
    if (sleepyZsRef.current) sleepyZsRef.current.style.opacity = e.showZ ? '1' : '0'
    MOUTH_IDS.forEach((id) => {
      const el = mouthRefs.current[id]
      if (el) el.style.opacity = id === e.mouth ? '1' : '0'
    })
  }, [emotion])

  useEffect(() => {
    return () => {
      if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []

    const blink = () => {
      const base = EMOTION_DATA[emotion]?.eyeScaleY ?? 1
      const L = eyeLRef.current
      const R = eyeRRef.current
      if (!L || !R) return
      L.style.transition = R.style.transition = 'transform 0.07s ease'
      L.style.transform = R.style.transform = 'scaleY(0.04)'
      const t1 = setTimeout(() => {
        if (!L || !R) return
        L.style.transition = R.style.transition = 'transform 0.13s ease-out'
        L.style.transform = R.style.transform = `scaleY(${base})`
        const t2 = setTimeout(() => {
          if (!L || !R) return
          L.style.transition = R.style.transition = 'transform 0.3s ease'
        }, 140)
        timers.push(t2)
      }, 95)
      timers.push(t1)
      const t3 = setTimeout(blink, 2600 + Math.random() * 3600)
      timers.push(t3)
    }

    const t0 = setTimeout(blink, 2600 + Math.random() * 3600)
    timers.push(t0)

    return () => {
      timers.forEach(clearTimeout)
    }
  }, [emotion])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const em = KEY_EMOTIONS[e.key]
      if (em) setEmotion(em)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setEmotion])

  useEffect(() => {
    if (isAsleep) {
      if (pupilLRef.current) {
        pupilLRef.current.setAttribute('cx', '334')
        pupilLRef.current.setAttribute('cy', '226')
      }
      if (pupilRRef.current) {
        pupilRRef.current.setAttribute('cx', '690')
        pupilRRef.current.setAttribute('cy', '226')
      }
      return
    }

    let timer: ReturnType<typeof setTimeout>
    const lookAround = () => {
      const dx = Math.round((Math.random() - 0.5) * 30)
      const dy = Math.round((Math.random() - 0.5) * 16)
      if (pupilLRef.current) {
        pupilLRef.current.setAttribute('cx', String(334 + dx))
        pupilLRef.current.setAttribute('cy', String(226 + dy))
      }
      if (pupilRRef.current) {
        pupilRRef.current.setAttribute('cx', String(690 + dx))
        pupilRRef.current.setAttribute('cy', String(226 + dy))
      }
      timer = setTimeout(lookAround, 3000 + Math.random() * 4000)
    }
    timer = setTimeout(lookAround, 3000 + Math.random() * 4000)
    return () => clearTimeout(timer)
  }, [isAsleep])

  const handleZone = useCallback(
    (zone: ZoneName) => {
      gestureUnlock.onZone(zone)

      if (zone === 'forehead') {
        setScreen('activity-picker')
        return
      }
      if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current)

      const { isAsleep: sleeping, emotion: currentEmotion } = usePersona.getState()

      if (sleeping) wake()

      // Wake phrase when waking, zone phrase when already awake
      play(getPhraseFile(sleeping ? 'wake' : ZONE_PHRASE[zone]))

      const targetEmotion = ZONE_EMOTION[zone]
      if (targetEmotion) {
        // After wake(), the machine sets emotion to 'calmo' — restore to calmo after reaction
        prevEmotionRef.current = sleeping ? 'calmo' : currentEmotion
        setEmotion(targetEmotion)
        restoreTimerRef.current = setTimeout(() => {
          setEmotion(prevEmotionRef.current)
        }, 1500)
      }
    },
    [wake, setEmotion, play, setScreen, gestureUnlock],
  )

  const handleSwipeStart = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartXRef.current = e.clientX
  }, [])

  const handleSwipeEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (swipeStartXRef.current === null) return
      const delta = e.clientX - swipeStartXRef.current
      swipeStartXRef.current = null
      if (Math.abs(delta) < 80) return
      const { isAsleep: sleeping, emotion: current } = usePersona.getState()
      if (sleeping) wake()
      const idx = EMOTIONS_ORDER.indexOf(current)
      const next =
        delta < 0
          ? EMOTIONS_ORDER[(idx - 1 + EMOTIONS_ORDER.length) % EMOTIONS_ORDER.length]
          : EMOTIONS_ORDER[(idx + 1) % EMOTIONS_ORDER.length]
      setEmotion(next)
    },
    [wake, setEmotion],
  )

  const setMouthRef = useCallback(
    (id: MouthId) => (el: SVGElement | null) => {
      mouthRefs.current[id] = el ?? undefined
    },
    [],
  )

  return (
    <div
      className="w-full h-full"
      onPointerDown={handleSwipeStart}
      onPointerUp={handleSwipeEnd}
    >
      <svg
        viewBox="0 0 1024 600"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="shine" cx="34%" cy="26%" r="60%">
            <stop offset="0%" stopColor="white" stopOpacity="0.26" />
            <stop offset="50%" stopColor="white" stopOpacity="0.04" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="shadow" cx="50%" cy="105%" r="65%">
            <stop offset="0%" stopColor="black" stopOpacity="0.12" />
            <stop offset="100%" stopColor="black" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Face background */}
        <rect
          ref={faceBaseRef}
          x="0" y="0" width="1024" height="600"
          className="face-base" fill="oklch(88% 0.10 76)"
        />
        <rect x="0" y="0" width="1024" height="600" fill="url(#shadow)" pointerEvents="none" />
        <rect x="0" y="0" width="1024" height="600" fill="url(#shine)" pointerEvents="none" />

        {/* Cheeks */}
        <circle
          ref={cheekLRef} id="cheekL" cx="148" cy="330" r="76"
          fill="oklch(65% 0.22 38)" className="face-cheek" style={{ opacity: 0.3 }}
        />
        <circle
          ref={cheekRRef} id="cheekR" cx="876" cy="330" r="76"
          fill="oklch(65% 0.22 38)" className="face-cheek" style={{ opacity: 0.3 }}
        />

        {/* Left eye */}
        <g ref={eyeLRef} id="eyeL" className="face-eye">
          <circle cx="334" cy="226" r="84" fill="oklch(15% 0.04 46)" />
          <circle cx="334" cy="222" r="80" fill="white" />
          <circle cx="334" cy="226" r="52" fill="oklch(23% 0.08 44)" />
          <circle ref={pupilLRef} id="pupilL" cx="334" cy="226" r="32" fill="oklch(7% 0.003 0)" />
          <circle cx="354" cy="204" r="18" fill="white" />
          <circle cx="316" cy="242" r="8" fill="white" opacity="0.45" />
        </g>

        {/* Right eye */}
        <g ref={eyeRRef} id="eyeR" className="face-eye">
          <circle cx="690" cy="226" r="84" fill="oklch(15% 0.04 46)" />
          <circle cx="690" cy="222" r="80" fill="white" />
          <circle cx="690" cy="226" r="52" fill="oklch(23% 0.08 44)" />
          <circle ref={pupilRRef} id="pupilR" cx="690" cy="226" r="32" fill="oklch(7% 0.003 0)" />
          <circle cx="710" cy="204" r="18" fill="white" />
          <circle cx="672" cy="242" r="8" fill="white" opacity="0.45" />
        </g>

        {/* Eyebrows */}
        <path
          ref={browLRef} id="browL"
          stroke="oklch(17% 0.05 44)" strokeWidth="14" fill="none" strokeLinecap="round"
        />
        <path
          ref={browRRef} id="browR"
          stroke="oklch(17% 0.05 44)" strokeWidth="14" fill="none" strokeLinecap="round"
        />

        {/* Nose */}
        <ellipse cx="512" cy="346" rx="11" ry="8" fill="oklch(70% 0.12 64)" />

        {/* Mouths — all rendered, only active one visible */}
        <path
          ref={setMouthRef('mCalm') as React.RefCallback<SVGPathElement>}
          id="mCalm" className="face-mouth"
          d="M 428,430 Q 512,468 596,430"
          stroke="oklch(28% 0.07 46)" strokeWidth="9" fill="none" strokeLinecap="round"
        />
        <path
          ref={setMouthRef('mHappy') as React.RefCallback<SVGPathElement>}
          id="mHappy" className="face-mouth"
          d="M 408,424 Q 512,476 616,424"
          stroke="oklch(28% 0.07 46)" strokeWidth="9" fill="none" strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <path
          ref={setMouthRef('mSad') as React.RefCallback<SVGPathElement>}
          id="mSad" className="face-mouth"
          d="M 420,458 Q 512,420 604,458"
          stroke="oklch(28% 0.07 46)" strokeWidth="9" fill="none" strokeLinecap="round"
          style={{ opacity: 0 }}
        />
        <g
          ref={setMouthRef('mExcited') as React.RefCallback<SVGGElement>}
          id="mExcited" className="face-mouth" style={{ opacity: 0 }}
        >
          <path
            d="M 410,424 Q 512,504 614,424 Q 594,462 512,472 Q 430,462 410,424 Z"
            fill="oklch(44% 0.24 22)" stroke="none"
          />
          <ellipse cx="512" cy="432" rx="88" ry="17" fill="white" />
          <path
            d="M 406,422 Q 512,508 618,422"
            stroke="oklch(28% 0.07 46)" strokeWidth="9" fill="none" strokeLinecap="round"
          />
        </g>
        <ellipse
          ref={setMouthRef('mSleepy') as React.RefCallback<SVGEllipseElement>}
          id="mSleepy" className="face-mouth"
          cx="512" cy="448" rx="34" ry="26"
          fill="oklch(44% 0.24 22)" stroke="oklch(28% 0.07 46)" strokeWidth="8"
          style={{ opacity: 0 }}
        />
        <path
          ref={setMouthRef('mAngry') as React.RefCallback<SVGPathElement>}
          id="mAngry" className="face-mouth"
          d="M 430,444 Q 512,436 594,444"
          stroke="oklch(28% 0.07 46)" strokeWidth="9" fill="none" strokeLinecap="round"
          style={{ opacity: 0 }}
        />

        {/* ZzZz */}
        <g
          ref={sleepyZsRef} id="sleepyZs" className="face-sleepy-zs"
          style={{ opacity: 0 }} pointerEvents="none"
        >
          <text className="z-letter z-s" x="734" y="232">z</text>
          <text className="z-letter z-m" x="774" y="178">Z</text>
          <text className="z-letter z-l" x="820" y="118">Z</text>
        </g>

        {/* Touch zones — rendered last so they sit on top */}
        <TouchZones
          onZone={handleZone}
          onZoneHold={gestureUnlock.onZoneHold}
          holdDurationMs={2000}
        />
      </svg>
    </div>
  )
}
