import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ResetPasswordPage } from './ResetPasswordPage'

const base = { projectName: 'My Portal', onSubmit: vi.fn(), isLoading: false }

describe('ResetPasswordPage', () => {
  it('shows validating state', () => {
    render(<ResetPasswordPage {...base} isValidating />)
    expect(screen.getByText(/validating/i)).toBeTruthy()
  })

  it('shows invalid state when isValid=false', () => {
    render(<ResetPasswordPage {...base} isValid={false} />)
    expect(screen.getByText(/invalid|expired/i)).toBeTruthy()
  })

  it('enforces min password length and match, then submits', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<ResetPasswordPage {...base} onSubmit={onSubmit} isValid minPasswordLength={8} />)
    fireEvent.change(screen.getByPlaceholderText('New password'), { target: { value: 'short' } })
    fireEvent.change(screen.getByPlaceholderText('Confirm password'), { target: { value: 'short' } })
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }))
    await waitFor(() => expect(screen.getByText(/at least 8 characters/i)).toBeTruthy())
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.change(screen.getByPlaceholderText('New password'), { target: { value: 'longenough1' } })
    fireEvent.change(screen.getByPlaceholderText('Confirm password'), { target: { value: 'longenough1' } })
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('longenough1'))
  })

  it('shows success state', () => {
    render(<ResetPasswordPage {...base} isSuccess successMessage="Password updated" />)
    expect(screen.getByText('Password updated')).toBeTruthy()
  })
})
