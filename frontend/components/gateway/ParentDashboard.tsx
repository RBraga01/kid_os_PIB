'use client'

import { useEffect, useState } from 'react'
import { useCopy, useLanguage } from '@/store/useLanguage'
import { isLanguage } from '@/lib/language'
import { fetchStats, clearHistory, changePin, lockParentPanel, type Stats } from '@/lib/api'
import { useVoiceSettings } from '@/store/useVoiceSettings'
import { useAudio } from '@/hooks/useAudio'
import { UI_AUDIO } from '@/lib/uiAudio'
import PhrasesEditor from './PhrasesEditor'

interface Props {
  onClose: () => void
}

type PinStatus = 'idle' | 'loading' | 'done' | 'error' | 'mismatch'

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center justify-center bg-white/5 rounded-2xl p-4 gap-1">
      <p className="text-white text-2xl font-bold">{value}</p>
      <p className="text-white/50 text-xs text-center">{label}</p>
    </div>
  )
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mt-2">
      {children}
    </p>
  )
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  format: (v: number) => string
  onChange: (v: number) => void
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-white/60 text-sm w-28 shrink-0">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 accent-amber-400"
      />
      <span className="text-white/60 text-sm w-10 text-right">{format(value)}</span>
    </div>
  )
}

export default function ParentDashboard({ onClose }: Props) {
  const copy = useCopy()
  const language = useLanguage((state) => state.language)
  const setLanguage = useLanguage((state) => state.setLanguage)
  const [view, setView] = useState<'main' | 'phrases'>('main')
  const [stats, setStats] = useState<Stats | null>(null)
  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinStatus, setPinStatus] = useState<PinStatus>('idle')
  const [historyStatus, setHistoryStatus] = useState<'idle' | 'clearing' | 'cleared' | 'error'>('idle')

  const volume = useVoiceSettings((s) => s.volume)
  const rate = useVoiceSettings((s) => s.rate)
  const setVolume = useVoiceSettings((s) => s.setVolume)
  const setRate = useVoiceSettings((s) => s.setRate)
  const { play } = useAudio()

  useEffect(() => {
    fetchStats().then(setStats)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      lockParentPanel()
      onClose()
    }, 10 * 60 * 1000)
    return () => clearTimeout(timer)
  }, [onClose])

  const handleChangePin = async () => {
    if (pinStatus === 'loading') return
    if (currentPin.length !== 4 || newPin.length !== 4 || !/^\d{4}$/.test(newPin)) return
    if (newPin !== confirmPin) {
      setPinStatus('mismatch')
      return
    }
    setPinStatus('loading')
    const ok = await changePin(currentPin, newPin)
    setPinStatus(ok ? 'done' : 'error')
    if (ok) {
      setCurrentPin('')
      setNewPin('')
      setConfirmPin('')
    }
  }

  const handleClearHistory = async () => {
    if (!window.confirm(copy.clearConfirm)) return
    setHistoryStatus('clearing')
    const cleared = await clearHistory()
    setHistoryStatus(cleared ? 'cleared' : 'error')
    if (cleared) setStats(await fetchStats())
  }

  const pinLabel =
    pinStatus === 'loading'  ? copy.saving :
    pinStatus === 'done'     ? copy.pinChanged :
    pinStatus === 'error'    ? copy.retry :
    pinStatus === 'mismatch' ? copy.pinMismatch :
    copy.changePin

  if (view === 'phrases') {
    return <PhrasesEditor onBack={() => setView('main')} />
  }

  return (
    <div className="flex flex-col h-full bg-neutral-900 text-white p-6 gap-4 overflow-y-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">{copy.parentPanel}</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView('phrases')}
            className="text-white/40 text-sm hover:text-amber-400 transition-colors"
          >
            {copy.phrases} 💬
          </button>
          <button
            onClick={() => { lockParentPanel(); onClose() }}
            data-testid="dashboard-close"
            className="text-white/40 text-sm hover:text-white/70"
          >
            {copy.close}
          </button>
        </div>
      </div>

      <label className="flex items-center justify-between gap-3 bg-white/5 rounded-2xl p-4">
        <span className="text-sm font-semibold">{copy.language}</span>
        <select
          value={language}
          onChange={(event) => {
            const nextLanguage = event.target.value
            if (isLanguage(nextLanguage)) setLanguage(nextLanguage)
          }}
          className="rounded-lg bg-neutral-800 px-3 py-2 text-sm text-white"
        >
          <option value="pt-PT" lang="pt-PT">Português (Portugal)</option>
          <option value="en" lang="en">English</option>
        </select>
      </label>

      {stats ? (
        <div className="grid grid-cols-3 gap-3">
          <StatCard label={copy.screenTime} value={`${stats.screen_time_minutes} min`} />
          <StatCard label={copy.completed} value={String(stats.activities_completed)} />
          <StatCard label={copy.accepted} value={String(stats.prompts_accepted)} />
        </div>
      ) : (
        <p className="text-white/40 text-center py-4">{copy.statsUnavailable}</p>
      )}

      <button
        onClick={handleClearHistory}
        disabled={historyStatus === 'clearing'}
        className="self-start text-sm text-red-300 underline disabled:opacity-50"
      >
        {copy.clearHistory}
      </button>
      {historyStatus === 'cleared' && <p role="status">{copy.cleared}</p>}
      {historyStatus === 'error' && <p role="status">{copy.clearFailed}</p>}

      <SectionLabel>{copy.voice}</SectionLabel>
      <div className="flex flex-col gap-3 bg-white/5 rounded-2xl p-4">
        <Slider
          label={copy.volume}
          value={volume}
          min={0.1}
          max={1.0}
          step={0.05}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={setVolume}
        />
        <Slider
          label={copy.speed}
          value={rate}
          min={0.5}
          max={1.5}
          step={0.05}
          format={(v) => `${v.toFixed(2)}×`}
          onChange={setRate}
        />
        <button
          onClick={() => play(UI_AUDIO.testarVoz)}
          className="text-white/40 text-xs underline text-left hover:text-white/60"
        >
          {copy.testVoice}
        </button>
      </div>

      <SectionLabel>{copy.security}</SectionLabel>
      <div className="flex flex-col gap-3 bg-white/5 rounded-2xl p-4">
        <div className="flex gap-3 items-center">
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            aria-label={copy.currentPin}
            placeholder={copy.currentPin}
            value={currentPin}
            onChange={(e) => { setCurrentPin(e.target.value.replace(/\D/g, '')); setPinStatus('idle') }}
            className="min-w-0 flex-1 bg-white/10 rounded-xl px-3 py-2 text-center text-xl tracking-widest placeholder:text-white/20 focus:outline-hidden"
          />
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            aria-label={copy.newPin}
            placeholder={copy.newPin}
            value={newPin}
            onChange={(e) => { setNewPin(e.target.value.replace(/\D/g, '')); setPinStatus('idle') }}
            className="min-w-0 flex-1 bg-white/10 rounded-xl px-3 py-2 text-center text-xl tracking-widest placeholder:text-white/20 focus:outline-hidden"
          />
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            aria-label={copy.confirmPin}
            placeholder={copy.pinConfirmation}
            value={confirmPin}
            onChange={(e) => { setConfirmPin(e.target.value.replace(/\D/g, '')); setPinStatus('idle') }}
            className="min-w-0 flex-1 bg-white/10 rounded-xl px-3 py-2 text-center text-xl tracking-widest placeholder:text-white/20 focus:outline-hidden"
          />
          <button
            onClick={handleChangePin}
            disabled={pinStatus === 'loading' || currentPin.length !== 4 || newPin.length !== 4 || confirmPin.length !== 4}
            className={[
              'shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-all',
              pinStatus === 'done'    ? 'bg-green-600 text-white' :
              pinStatus === 'error' || pinStatus === 'mismatch' ? 'bg-red-600 text-white' :
              currentPin.length === 4 && newPin.length === 4 && confirmPin.length === 4
                ? 'bg-amber-500 text-black hover:bg-amber-400'
                : 'bg-white/10 text-white/30',
            ].join(' ')}
          >
            {pinLabel}
          </button>
        </div>
      </div>

    </div>
  )
}
