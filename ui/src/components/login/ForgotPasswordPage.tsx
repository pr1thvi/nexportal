'use client'

import React, { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { AuthPageShell } from './AuthPageShell'
import type { HeroPanelProps } from './LoginHeroPanel'
import type { AuthFooterProps } from './AuthPageFooter'
import { CaptchaField, validateCaptchaInput } from './CaptchaField'
import {
  FieldGroup, FieldShell, fieldInputClass, AuthSubmitButton, AuthSecondaryAction,
} from './auth-primitives'

export interface ForgotPasswordSubmitValues {
  email: string
  /** State of the optional extra checkbox (undefined when not configured). */
  extraChecked?: boolean
}

export interface ForgotPasswordPageProps {
  hero?: HeroPanelProps
  footer?: AuthFooterProps | false

  title?: string
  subtitle?: string
  onSubmit: (values: ForgotPasswordSubmitValues) => Promise<void>
  /** Visual captcha gate (client-side deterrent). Default true. */
  showCaptcha?: boolean
  /** Optional checkbox below the captcha (the reference shows "Admin"). Hidden by default. */
  extraCheckbox?: { label: string }
  backToLoginHref?: string
  onBackToLogin?: () => void
  submitLabel?: string
  isLoading?: boolean
  error?: string | null

  className?: string
  style?: React.CSSProperties
}

/* Port of nrai_template ForgotPasswordPanel.jsx on the split shell. */
export function ForgotPasswordPage({
  hero, footer,
  title = 'Forgot Password?',
  subtitle = 'Enter your e-mail address below to reset your password.',
  onSubmit, showCaptcha = true, extraCheckbox,
  backToLoginHref, onBackToLogin,
  submitLabel = 'Send Password Reset Link',
  isLoading, error,
  className, style,
}: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('')
  const [captcha, setCaptcha] = useState('')
  const [captchaCode, setCaptchaCode] = useState('')
  const [extraChecked, setExtraChecked] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [captchaError, setCaptchaError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setEmailError(null)
    setCaptchaError(null)
    setSubmitError(null)

    const trimmed = email.trim()
    if (!trimmed) { setEmailError('The email address field is required.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) { setEmailError('Please provide a valid email.'); return }

    if (showCaptcha) {
      const captchaErr = validateCaptchaInput(captcha, captchaCode)
      if (captchaErr) { setCaptchaError(captchaErr); return }
    }

    setSubmitting(true)
    try {
      await onSubmit({ email: trimmed, extraChecked: extraCheckbox ? extraChecked : undefined })
      setSent(true)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setSubmitting(false)
    }
  }

  const back = (backToLoginHref || onBackToLogin) && (
    <AuthSecondaryAction href={backToLoginHref} onClick={onBackToLogin}>Back To Login</AuthSecondaryAction>
  )

  const shownError = error ?? submitError
  const loading = isLoading || submitting

  return (
    <AuthPageShell hero={hero} footer={footer} className={className} style={style}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
        className="max-h-[calc(100%-8px)] w-full max-w-[400px] overflow-hidden rounded-2xl border border-gray-200 bg-white px-[clamp(22px,3vw,36px)] py-[clamp(22px,3.5vh,32px)] shadow-[0_4px_6px_rgba(0,0,0,0.06),0_24px_48px_rgba(0,0,0,0.18)] max-md:max-h-none max-md:rounded-[14px]"
      >
        <h1 className="mb-1.5 text-[clamp(22px,2.8vw,28px)] font-bold leading-[1.15] tracking-[-0.03em] text-gray-900">
          {title}
        </h1>

        {sent ? (
          <>
            <div className="px-0 pb-1 pt-2 text-center">
              <div aria-hidden="true" className="mx-auto mb-3 inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 size={28} />
              </div>
              <p className="mb-[18px] text-center text-xs leading-normal text-gray-500">
                If an account exists for <strong>{email.trim()}</strong>, we sent a password reset link.
              </p>
            </div>
            <AuthSubmitButton type="button" full onClick={onBackToLogin ?? (() => { if (backToLoginHref) window.location.href = backToLoginHref })}>
              Back To Login
            </AuthSubmitButton>
          </>
        ) : (
          <>
            <p className="mb-[clamp(16px,2.5vh,22px)] text-xs leading-normal text-gray-500">{subtitle}</p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
              <FieldGroup label="Email address" htmlFor="fp-email" required error={emailError}>
                <FieldShell
                  error={!!emailError}
                  icon={(
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  )}
                >
                  <input
                    id="fp-email"
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setEmailError(null) }}
                    placeholder="Email address"
                    autoComplete="email"
                    autoFocus
                    className={fieldInputClass}
                  />
                </FieldShell>
              </FieldGroup>

              {showCaptcha && (
                <CaptchaField
                  value={captcha}
                  onChange={(v) => { setCaptcha(v); setCaptchaError(null) }}
                  error={captchaError}
                  onCodeReady={setCaptchaCode}
                />
              )}

              {extraCheckbox && (
                <div className="-mt-0.5 flex items-center text-xs">
                  <label className="flex cursor-pointer select-none items-center gap-1.5 text-gray-500">
                    <input
                      type="checkbox"
                      checked={extraChecked}
                      onChange={(e) => setExtraChecked(e.target.checked)}
                      className="h-3.5 w-3.5 cursor-pointer accent-[var(--primary,#000080)]"
                    />
                    <span>{extraCheckbox.label}</span>
                  </label>
                </div>
              )}

              {shownError && (
                <p className="m-0 text-xs font-semibold leading-[1.35] text-red-600" role="alert">{shownError}</p>
              )}

              <div className="mt-1 flex items-stretch gap-2.5">
                {back}
                <AuthSubmitButton loading={loading}>{loading ? 'Sending…' : submitLabel}</AuthSubmitButton>
              </div>
            </form>
          </>
        )}
      </motion.div>
    </AuthPageShell>
  )
}
