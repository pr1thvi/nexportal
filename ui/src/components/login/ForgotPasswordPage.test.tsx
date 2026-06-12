import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ForgotPasswordPage } from './ForgotPasswordPage'

describe('ForgotPasswordPage', () => {
  it('validates email before submitting', async () => {
    const onSubmit = vi.fn()
    render(<ForgotPasswordPage onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Send Password Reset Link' }))
    await waitFor(() =>
      expect(screen.getByText('The email address field is required.')).toBeTruthy())
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('blocks submit on empty captcha', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<ForgotPasswordPage onSubmit={onSubmit} />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'a@b.co' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send Password Reset Link' }))
    await waitFor(() => expect(screen.getByText('Please enter valid captcha code.')).toBeTruthy())
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('skips captcha when showCaptcha=false and reaches success state', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<ForgotPasswordPage onSubmit={onSubmit} showCaptcha={false} />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'a@b.co' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send Password Reset Link' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ email: 'a@b.co', extraChecked: undefined }))
    await waitFor(() => expect(screen.getByText(/we sent a password reset link/i)).toBeTruthy())
  })
})
