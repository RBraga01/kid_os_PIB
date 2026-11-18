'use client'

import { useCallback, useEffect, useState } from 'react'
import { usePhrases } from '@/store/usePhrases'
import { fetchPhrases, createPhrase, updatePhrase, deletePhrase, type Phrase } from '@/lib/api'
import { useAudio } from '@/hooks/useAudio'

interface TriggerMeta {
  key: string
  label: string
  emoji: string
}

const TRIGGERS: TriggerMeta[] = [
  { key: 'boop',      label: 'Nariz',             emoji: '👃' },
  { key: 'eye',       label: 'Olhos',             emoji: '👁️' },
  { key: 'forehead',  label: 'Testa',             emoji: '🧠' },
  { key: 'mouth',     label: 'Boca',              emoji: '😄' },
  { key: 'cheek',     label: 'Bochechas',         emoji: '🌸' },
  { key: 'wake',      label: 'Acordar',           emoji: '☀️' },
  { key: 'idle_warn', label: 'Aviso de pausa',    emoji: '💤' },
]

type EditState = { id: number; text: string } | null
type AddState = { trigger: string; text: string; status: 'idle' | 'loading' | 'ok' | 'err' }

export default function PhrasesEditor({ onBack }: { onBack: () => void }) {
  const [phrases, setPhrases] = useState<Record<string, Phrase[]>>({})
  const [unavailable, setUnavailable] = useState(false)
  const refreshPlayback = usePhrases((s) => s.refresh)
  const refresh = useCallback(async () => {
    const data = await fetchPhrases()
    setUnavailable(data === null)
    setPhrases(data ?? {})
  }, [])

  useEffect(() => { void refresh() }, [refresh])
  const { play } = useAudio()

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
    await Promise.all([refresh(), refreshPlayback()])
    setAdding(null)
    if (result.audio_generated) play(`/audio/${result.wav_file}`)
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
    await Promise.all([refresh(), refreshPlayback()])
    setEditStatus('ok')
    if (result.audio_generated) play(`/audio/${(phrases[open ?? ''] ?? []).find(p => p.id === editing.id)?.wav_file ?? ''}`)
    setTimeout(() => { setEditing(null); setEditStatus('idle') }, 1200)
  }

  const handleDelete = async (id: number) => {
    setDeleting(id)
    await deletePhrase(id)
    await Promise.all([refresh(), refreshPlayback()])
    setDeleting(null)
  }

  return (
    <div className="flex flex-col h-full bg-neutral-900 text-white p-6 gap-4 overflow-y-auto">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-white/40 text-sm hover:text-white/70"
        >
          ← Voltar
        </button>
        <h1 className="text-xl font-bold">Frases das Zonas</h1>
      </div>

      <p className="text-white/40 text-xs">
        Toca numa zona para ver, adicionar ou editar frases. O áudio é gerado no dispositivo quando o Piper está configurado.
      </p>

      {unavailable && <p role="status">Frases indisponíveis. Volta a abrir o painel.</p>}
      <div className="flex flex-col gap-2">
        {TRIGGERS.map(({ key, label, emoji }) => {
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
                  <span className="font-semibold">{label}</span>
                  <span className="text-white/30 text-sm">{list.length} frase{list.length !== 1 ? 's' : ''}</span>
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
                              className="bg-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-400"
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
                                {editStatus === 'loading' ? 'A gerar áudio...' :
                                 editStatus === 'ok'      ? '✓ Guardado' :
                                 editStatus === 'err'     ? 'Erro' :
                                 'Guardar e gerar áudio'}
                              </button>
                              <button
                                onClick={() => { setEditing(null); setEditStatus('idle') }}
                                className="px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="flex-1 text-sm text-white/80">{phrase.text}</span>
                            <button
                              onClick={() => play(`/audio/${phrase.wav_file}`)}
                              title="Ouvir"
                              className="text-white/30 hover:text-amber-400 text-base px-1"
                            >
                              ▶
                            </button>
                            <button
                              onClick={() => startEdit(phrase)}
                              title="Editar"
                              className="text-white/30 hover:text-white text-sm px-1"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDelete(phrase.id)}
                              disabled={deleting === phrase.id}
                              title="Apagar"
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
                        placeholder="Escreve a nova frase..."
                        value={adding.text}
                        onChange={(e) => setAdding(a => a && { ...a, text: e.target.value, status: 'idle' })}
                        onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                        className="bg-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-400 placeholder:text-white/20"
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
                          {adding.status === 'loading' ? 'A gerar áudio...' :
                           adding.status === 'ok'      ? '✓ Adicionado!' :
                           adding.status === 'err'     ? 'Erro — tentar novamente' :
                           '✨ Gerar frase'}
                        </button>
                        <button
                          onClick={() => setAdding(null)}
                          className="px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => startAdd(key)}
                      className="mt-1 w-full text-center text-xs text-white/30 hover:text-amber-400 py-2 border border-dashed border-white/10 rounded-xl hover:border-amber-400/40 transition-colors"
                    >
                      + Adicionar frase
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
