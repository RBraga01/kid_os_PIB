import { renderToStaticMarkup } from 'react-dom/server'
import { describe, it, expect } from 'vitest'
import RootLayout from '@/app/layout'

describe('RootLayout', () => {
  it('renders children without overflow', () => {
    const markup = renderToStaticMarkup(
      <RootLayout><div data-testid="child">ok</div></RootLayout>
    )
    const document = new DOMParser().parseFromString(markup, 'text/html')
    expect(document.querySelector('[data-testid="child"]')?.textContent).toBe('ok')
  })
})
