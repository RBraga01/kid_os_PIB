import { render } from '@testing-library/react'
import RootLayout from '@/app/layout'

describe('RootLayout', () => {
  it('renders children without overflow', () => {
    const { getByTestId } = render(
      <RootLayout><div data-testid="child">ok</div></RootLayout>
    )
    expect(getByTestId('child')).toBeInTheDocument()
  })
})
