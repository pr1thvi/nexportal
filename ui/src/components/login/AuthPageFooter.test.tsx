import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthPageFooter } from './AuthPageFooter'

describe('AuthPageFooter', () => {
  it('renders copyright, links and powered-by', () => {
    render(
      <AuthPageFooter
        copyright="Copyright © 2026 ACME. All rights reserved."
        links={[{ label: 'Privacy Policy', href: '/privacy' }, { label: 'Support', href: '/support' }]}
        poweredBy={{ logoSrc: '/sts.svg', text: 'Powered by' }}
      />,
    )
    expect(screen.getByText(/ACME/)).toBeTruthy()
    expect(screen.getByText('Privacy Policy')).toBeTruthy()
    expect(screen.getByText('Powered by')).toBeTruthy()
  })

  it('hides sections when props omitted', () => {
    const { container } = render(<AuthPageFooter links={[]} />)
    expect(container.querySelectorAll('a').length).toBe(0)
    expect(container.textContent).toBe('')
  })
})
