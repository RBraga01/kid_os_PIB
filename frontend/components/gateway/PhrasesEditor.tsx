'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPhrases, fetchPhraseAudio, createPhrase, updatePhrase, deletePhrase, type Phrase } from '@/lib/api'
import { useAudio } from '@/hooks/useAudio'
import { useCopy, useLanguage } from '@/store/useLanguage'
import type { PhraseTrigger } from '@/lib/phrases'

interface TriggerMeta {
  key: PhraseTrigger
  emoji: string
}

const TRIGGERS: TriggerMeta[] = [
  { key: 'boop', emoji: '👃' },
  { key: 'eye', emoji: '👁️' },
  { key: 'forehead', emoji: '🧠' },
  { key: 'mouth', emoji: '😄' },
  { key: 'cheek', emoji: '🌸' },
  { key: 'wake', emoji: '☀️' },
  { key: 'idle_warn', emoji: '💤' },
]

type EditState = { id: number; text: string } | null
type AddState = { trigger: string; text: string; status: 'idle' | 'loading' | 'ok' | 'err' }

export default function PhrasesEditor({ onBack }: { onBack: () => void }) {
  const copy = useCopy()
  const language = useLanguage((state) => state.language)
  const [phrases, setPhrases] = useState<Record<string, Phrase[]>>({})
  const [unavailable, setUnavailable] = useState(false)
  const [audioUnavailable, setAudioUnavailable] = useState(false)
  const previewCleanup = useRef<(() => void) | null>(null)
  const active = useRef(false)
  const refresh = useCallback(() => fetchPhrases().then((data) => {
    setUnavailable(data === null)
    setPhrases(data ?? {})
  }), [])

  useEffect(() => { void refresh() }, [refresh])
  const { play } = useAudio()

  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
      previewCleanup.current?.()
    }
  }, [])

  const preview = async (id: number) => {
    if (!active.current) return
    previewCleanup.current?.()
    setAudioUnavailable(false)
    const controller = new AbortController()
    previewCleanup.current = () => controller.abort()
    const audio = await fetchPhraseAudio(id, controller.signal)
    if (controller.signal.aborted) return
    if (!audio) {
      setAudioUnavailable(true)
      return
    }
    const url = URL.createObjectURL(audio)
    const release = () => URL.revokeObjectURL(url)
    const stop = play(url, release)
    previewCleanup.current = () => {
      stop?.()
      release()
    }
  }

  const [open, setOpen] = useState<string | null>(null)
  const [editing, setEditing] = useState<EditState>(null)
  const [editStatus, setEditStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle')
  const [adding, setAdding] = useState<AddState | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)

  const toggle = (key: string) => {
    setOpen(prev => prev === key ? null : key)
    setEditing(null)
    setEditStatus('idle')
    setAdding(null)
  }

  const startAdd = (trigger: string) =>
    setAdding({ trigger, text: '', status: 'idle' })

  const handleAdd = async () => {
    if (!adding || !adding.text.trim()) return
    setAdding(a => a && { ...a, status: 'loading' })
    const result = await createPhrase(adding.trigger, adding.text.trim())
    if (!result) {
      setAdding(a => a && { ...a, status: 'err' })
      return
    }
    await refresh()
    setAdding(null)
    if (language === 'pt-PT' && result.audio_generated) void preview(result.id)
  }

  const startEdit = (phrase: Phrase) => {
    setEditing({ id: phrase.id, text: phrase.text })
    setEditStatus('idle')
  }

  const handleSave = async () => {
    if (!editing || !editing.text.trim()) return
    setEditStatus('loading')
    const result = await updatePhrase(editing.id, editing.text.trim())
    if (!result) { setEditStatus('err'); return }
    await refresh()
    setEditStatus('ok')
    if (language === 'pt-PT' && result.audio_generated) void preview(editing.id)
    setTimeout(() => { setEditing(null); setEditStatus('idle') }, 1200)
  }

  const handleDelete = async (id: number) => {
    setDeleting(id)
    await deletePhrase(id)
    await refresh()
    setDeleting(null)
  }

  return (
    <div className="flex flex-col h-full bg-neutral-900 text-white p-6 gap-4 overflow-y-auto">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-white/40 text-sm hover:text-white/70"
        >
          ← {copy.back}
        </button>
        <h1 className="text-xl font-bold">{copy.phraseTitle}</h1>
      </div>

      <p className="text-white/40 text-xs">
        {copy.phraseHelp}
      </p>

      {unavailable && <p role="status">{copy.phrasesUnavailable}</p>}
      {audioUnavailable && <p role="status">{copy.audioUnavailable}</p>}
      <div className="flex flex-col gap-2">
        {TRIGGERS.map(({ key, emoji }) => {
          const list = phrases[key] ?? []
          const isOpen = open === key

          return (
            <div key={key} className="bg-white/5 rounded-2xl overflow-hidden">
              {/* Zone header */}
              <button
                onClick={() => toggle(key)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{emoji}</span>
                  <span className="font-semibold">{copy.zones[key]}</span>
                  <span className="text-white/30 text-sm">{list.length} {list.length === 1 ? copy.phraseSingular : copy.phrasePlural}</span>
                </div>
                <span className="text-white/30 text-lg">{isOpen ? '▲' : '▼'}</span>
              </button>

              {/* Expanded content */}
              {isOpen && (
                <div className="px-4 pb-4 flex flex-col gap-2 border-t border-white/10 pt-3">
                  {list.map((phrase) => {
                    const isEditing = editing?.id === phrase.id

                    return (
                      <div key={phrase.id} className="bg-white/5 rounded-xl p-3">
                        {isEditing ? (
                          <div className="flex flex-col gap-2">
                            <input
                              type="text"
                              value={editing.text}
                              onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                              className="bg-white/10 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-amber-400"
                              autoFocus
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={handleSave}
                                disabled={editStatus === 'loading' || !editing.text.trim()}
                                className={[
                                  'flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all',
                                  editStatus === 'ok'  ? 'bg-green-600 text-white' :
                                  editStatus === 'err' ? 'bg-red-600 text-white' :
                                  editStatus === 'loading' ? 'bg-white/10 text-white/40' :
                                  'bg-amber-500 text-black hover:bg-amber-400',
                                ].join(' ')}
                              >
                                {editStatus === 'loading' ? copy.generating :
                                 editStatus === 'ok'      ? copy.saved :
                                 editStatus === 'err'     ? copy.error :
                                 copy.saveAudio}
                              </button>
                              <button
                                onClick={() => { setEditing(null); setEditStatus('idle') }}
                                className="px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70"
                              >
                                {copy.cancel}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="flex-1 text-sm text-white/80">{phrase.text}</span>
                            <button
                              onClick={() => void preview(phrase.id)}
                              title={copy.listen}
                              className="text-white/30 hover:text-amber-400 text-base px-1"
                            >
                              ▶
                            </button>
                            <button
                              onClick={() => startEdit(phrase)}
                              title={copy.edit}
                              className="text-white/30 hover:text-white text-sm px-1"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDelete(phrase.id)}
                              disabled={deleting === phrase.id}
                              title={copy.delete}
                              className="text-white/30 hover:text-red-400 text-sm px-1 disabled:opacity-30"
                            >
                              🗑️
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {/* Add new phrase */}
                  {adding?.trigger === key ? (
                    <div className="flex flex-col gap-2 mt-1">
                      <input
                        type="text"
                        placeholder={copy.newPhrase}
                        value={adding.text}
                        onChange={(e) => setAdding(a => a && { ...a, text: e.target.value, status: 'idle' })}
                        onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                        className="bg-white/10 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-amber-400 placeholder:text-white/20"
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleAdd}
                          disabled={adding.status === 'loading' || !adding.text.trim()}
                          className={[
                            'flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all',
                            adding.status === 'ok'  ? 'bg-green-600 text-white' :
                            adding.status === 'err' ? 'bg-red-600 text-white' :
                            adding.status === 'loading' ? 'bg-white/10 text-white/40' :
                            adding.text.trim() ? 'bg-amber-500 text-black hover:bg-amber-400' : 'bg-white/10 text-white/30',
                          ].join(' ')}
                        >
                          {adding.status === 'loading' ? copy.generating :
                           adding.status === 'ok'      ? copy.added :
                           adding.status === 'err'     ? copy.retry :
                           copy.generatePhrase}
                        </button>
                        <button
                          onClick={() => setAdding(null)}
                          className="px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70"
                        >
                          {copy.cancel}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => startAdd(key)}
                      className="mt-1 w-full text-center text-xs text-white/30 hover:text-amber-400 py-2 border border-dashed border-white/10 rounded-xl hover:border-amber-400/40 transition-colors"
                    >
                      + {copy.addPhrase}
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
