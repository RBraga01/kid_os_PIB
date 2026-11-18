import { ALL_PROMPTS } from './realWorldPrompts'

const API_BASE = 'http://127.0.0.1:8100'
let parentToken: string | null = null

function parentHeaders(headers?: HeadersInit): Headers {
  const result = new Headers(headers)
  if (parentToken) result.set('Authorization', `Bearer ${parentToken}`)
  return result
}

async function openOrRenewSession(path: string, method: string, body: object): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: parentHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(body),
    })
    if (!res.ok) return false
    const { token } = await res.json()
    if (typeof token !== 'string' || !token) return false
    parentToken = token
    return true
  } catch {
    return false
  }
}

export function lockParentPanel(): void {
  const headers = parentHeaders()
  parentToken = null
  void fetch(`${API_BASE}/settings/lock`, { method: 'POST', headers }).catch(() => {})
}

export interface ActivityLog {
  activity: string
  duration_seconds: number
  completed: boolean
  abandoned?: boolean
}

export async function logActivity(data: ActivityLog): Promise<void> {
  try {
    await fetch(`${API_BASE}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch {
    // non-critical: log failure silently
  }
}

export interface Stats {
  screen_time_minutes: number
  activities_completed: number
  prompts_accepted: number
}

export async function fetchStats(): Promise<Stats | null> {
  try {
    const res = await fetch(`${API_BASE}/stats/today`, { headers: parentHeaders() })
    if (!res.ok) return null
    return (await res.json()) as Stats
  } catch {
    return null
  }
}

export async function clearHistory(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/stats/history`, { method: 'DELETE', headers: parentHeaders() })
    return res.ok
  } catch {
    return false
  }
}

export async function logSession(duration_seconds: number): Promise<void> {
  try {
    await fetch(`${API_BASE}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ duration_seconds }),
    })
  } catch {
    // non-critical
  }
}

export async function verifyPin(pin: string): Promise<boolean> {
  parentToken = null
  return openOrRenewSession('/settings/verify-pin', 'POST', { pin })
}

export async function logPrompt(prompt: string, accepted: boolean): Promise<void> {
  const promptId = ALL_PROMPTS.indexOf(prompt)
  if (promptId === -1) return
  try {
    await fetch(`${API_BASE}/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt_id: promptId, accepted }),
    })
  } catch {
    // non-critical
  }
}

export async function changePin(currentPin: string, newPin: string): Promise<boolean> {
  return openOrRenewSession('/settings/pin', 'PUT', { current_pin: currentPin, new_pin: newPin })
}

export interface Phrase {
  id: number
  trigger: string
  text: string
  wav_file: string
}

export async function fetchPhraseAudio(id: number, signal: AbortSignal): Promise<Blob | null> {
  try {
    const res = await fetch(`${API_BASE}/phrases/${id}/audio`, { headers: parentHeaders(), signal })
    return res.ok ? await res.blob() : null
  } catch {
    return null
  }
}

export async function fetchPhrases(): Promise<Record<string, Phrase[]> | null> {
  try {
    const res = await fetch(`${API_BASE}/phrases`, { headers: parentHeaders() })
    if (!res.ok) return null
    return (await res.json()) as Record<string, Phrase[]>
  } catch {
    return null
  }
}

export async function createPhrase(
  trigger: string,
  text: string,
): Promise<(Phrase & { audio_generated: boolean }) | null> {
  try {
    const res = await fetch(`${API_BASE}/phrases`, {
      method: 'POST',
      headers: parentHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ trigger, text }),
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function updatePhrase(
  id: number,
  text: string,
): Promise<{ audio_generated: boolean } | null> {
  try {
    const res = await fetch(`${API_BASE}/phrases/${id}`, {
      method: 'PUT',
      headers: parentHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ text }),
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function deletePhrase(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/phrases/${id}`, { method: 'DELETE', headers: parentHeaders() })
    return res.ok
  } catch {
    return false
  }
}
