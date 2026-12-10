import { render, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import PromptOverlay from '@/components/prompts/PromptOverlay'

const PROMPT = 'Vai buscar algo azul!'

describe('PromptOverlay', () => {
  it('renders the prompt text', () => {
    const { getByTestId } = render(
      <PromptOverlay prompt={PROMPT} promptId={0} onAccept={vi.fn()} onDismiss={vi.fn()} />,
    )
    expect(getByTestId('prompt-text')).toHaveTextContent(PROMPT)
  })

  it('calls onAccept when accept button clicked', () => {
    const onAccept = vi.fn()
    const { getByTestId } = render(
      <PromptOverlay prompt={PROMPT} promptId={0} onAccept={onAccept} onDismiss={vi.fn()} />,
    )
    fireEvent.click(getByTestId('prompt-accept'))
    expect(onAccept).toHaveBeenCalledTimes(1)
  })

  it('calls onDismiss when dismiss button clicked', () => {
    const onDismiss = vi.fn()
    const { getByTestId } = render(
      <PromptOverlay prompt={PROMPT} promptId={0} onAccept={vi.fn()} onDismiss={onDismiss} />,
    )
    fireEvent.click(getByTestId('prompt-dismiss'))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
