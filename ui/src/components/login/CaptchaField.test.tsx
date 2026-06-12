import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CaptchaField, validateCaptchaInput } from './CaptchaField'

describe('validateCaptchaInput', () => {
  it('rejects empty input', () => {
    expect(validateCaptchaInput('', '12345')).toBe('Please enter valid captcha code.')
  })
  it('rejects non-5-digit input', () => {
    expect(validateCaptchaInput('12a45', '12345')).toBe('Please enter valid captcha code.')
  })
  it('rejects wrong code', () => {
    expect(validateCaptchaInput('11111', '12345')).toBe('Sorry, the CAPTCHA code entered was incorrect!')
  })
  it('accepts the right code', () => {
    expect(validateCaptchaInput('12345', '12345')).toBeNull()
  })
})

describe('CaptchaField', () => {
  it('renders input and reports generated code via onCodeReady', () => {
    const onCodeReady = vi.fn()
    render(<CaptchaField value="" onChange={() => {}} onCodeReady={onCodeReady} />)
    expect(screen.getByPlaceholderText('CAPTCHA')).toBeTruthy()
    expect(onCodeReady).toHaveBeenCalledWith(expect.stringMatching(/^\d{5}$/))
  })
})
