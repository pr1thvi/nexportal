import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthPageShell } from './AuthPageShell'

describe('AuthPageShell', () => {
  it('split layout renders hero + children + footer', () => {
    render(
      <AuthPageShell
        hero={{ brand: { logoSrc: '/l.svg', title: 'NRAI' } }}
        footer={{ copyright: '© 2026 NRAI' }}
      >
        <div>card-content</div>
      </AuthPageShell>,
    )
    expect(screen.getByText('NRAI')).toBeTruthy()
    expect(screen.getByText('card-content')).toBeTruthy()
    expect(screen.getByText('© 2026 NRAI')).toBeTruthy()
  })

  it('footer={false} hides the footer', () => {
    const { container } = render(
      <AuthPageShell footer={false}><div>x</div></AuthPageShell>,
    )
    expect(container.querySelector('footer')).toBeNull()
  })

  it('register layout renders tricolor bar and centered main', () => {
    const { container } = render(
      <AuthPageShell layout="register"><div>reg-form</div></AuthPageShell>,
    )
    expect(screen.getByText('reg-form')).toBeTruthy()
    expect(container.querySelector('[data-tricolor]')).toBeTruthy()
  })
})
