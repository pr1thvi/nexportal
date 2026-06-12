import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FieldGroup, FieldShell, AuthSubmitButton } from './auth-primitives'

describe('auth-primitives', () => {
  it('FieldGroup renders label, required mark and error', () => {
    render(
      <FieldGroup label="Email" htmlFor="e" required error="Required field">
        <input id="e" />
      </FieldGroup>,
    )
    expect(screen.getByText('Email')).toBeTruthy()
    expect(screen.getByText('*')).toBeTruthy()
    expect(screen.getByText('Required field')).toBeTruthy()
  })

  it('FieldShell applies error border class', () => {
    const { container } = render(<FieldShell error><input /></FieldShell>)
    expect((container.firstChild as HTMLElement).className).toContain('border-red-600')
  })

  it('AuthSubmitButton disables while loading', () => {
    render(<AuthSubmitButton loading>Sign In</AuthSubmitButton>)
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true)
  })
})
