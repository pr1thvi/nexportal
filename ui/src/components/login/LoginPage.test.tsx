import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LoginPage } from './LoginPage'

describe('LoginPage', () => {
  it('submits identifier, password and remember', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<LoginPage onSubmit={onSubmit} />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'a@b.c' } })
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'pw' } })
    fireEvent.click(screen.getByLabelText(/remember me/i))
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ identifier: 'a@b.c', password: 'pw', remember: true }))
  })

  it('toggles password visibility with SHOW/HIDE', () => {
    render(<LoginPage onSubmit={vi.fn()} />)
    const pw = screen.getByPlaceholderText('Password') as HTMLInputElement
    expect(pw.type).toBe('password')
    fireEvent.click(screen.getByRole('button', { name: 'SHOW' }))
    expect(pw.type).toBe('text')
  })

  it('shows thrown submit errors', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Invalid credentials'))
    render(<LoginPage onSubmit={onSubmit} />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'a@b.c' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    await waitFor(() => expect(screen.getByText('Invalid credentials')).toBeTruthy())
  })

  it('shows RoleSelectSplash when onSubmit resolves role both', async () => {
    const onSubmit = vi.fn().mockResolvedValue({ role: 'both' })
    render(
      <LoginPage
        onSubmit={onSubmit}
        roles={[{ key: 'coach', label: 'Continue as Coach', description: 'Manage athletes', icon: <span /> }]}
        onRoleSelect={vi.fn()}
        roleSplash={{ logoSrc: '/l.svg', projectName: 'My Portal' }}
      />,
    )
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'a@b.c' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    await waitFor(() => expect(screen.getByText('Continue as Coach')).toBeTruthy())
  })

  it('hides register button and app badges when omitted', () => {
    render(<LoginPage onSubmit={vi.fn()} />)
    expect(screen.queryByText(/registration/i)).toBeNull()
    expect(screen.queryByLabelText(/google play/i)).toBeNull()
  })
})
