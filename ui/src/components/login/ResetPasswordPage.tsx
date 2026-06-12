'use client'

import React, { useState, type FormEvent } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { AuthPageShell } from './AuthPageShell'
import type { HeroPanelProps } from './LoginHeroPanel'
import type { AuthFooterProps } from './AuthPageFooter'
import { LoadingSpinner } from '../ui/LoadingSpinner'
import {
  FieldGroup, FieldShell, fieldInputClass, ShowHideButton,
  AuthSubmitButton, AuthSecondaryAction,
} from './auth-primitives'

export interface ResetPasswordPageProps {
  projectName: string
  projectSubtitle?: string
  logoSrc?: string
  logoAlt?: string
  logoSize?: number

  /** Token validation flow. */
  isValidating?: boolean
  isValid?: boolean
  isSuccess?: boolean

  onSubmit: (password: string) => Promise<void>
  isLoading: boolean
  error?: string | null

  successMessage?: string
  successSubMessage?: string
  invalidMessage?: string
  invalidSubMessage?: string
  validatingMessage?: string
  minPasswordLength?: number

  onBackToLogin?: () => void
  backToLoginHref?: string

  /** New-design shell slots. */
  hero?: HeroPanelProps
  footer?: AuthFooterProps | false

  className?: string
  style?: React.CSSProperties
}

const cardClass =
  'max-h-[calc(100%-8px)] w-full max-w-[400px] overflow-hidden rounded-2xl border border-gray-200 bg-white px-[clamp(22px,3vw,36px)] py-[clamp(22px,3.5vh,32px)] shadow-[0_4px_6px_rgba(0,0,0,0.06),0_24px_48px_rgba(0,0,0,0.18)] max-md:max-h-none max-md:rounded-[14px]'

function CardShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
      className={cardClass}
    >
      {children}
    </motion.div>
  )
}

/* Reset-password page in the split-shell design (extrapolated from the login/forgot cards). */
export function ResetPasswordPage({
  projectName, projectSubtitle, logoSrc, logoAlt, logoSize = 44,
  isValidating, isValid, isSuccess,
  onSubmit, isLoading, error,
  successMessage = 'Password reset successful',
  successSubMessage = 'You can now sign in with your new password.',
  invalidMessage = 'Invalid or expired link',
  invalidSubMessage = 'Request a new password reset link and try again.',
  validatingMessage = 'Validating your reset link…',
  minPasswordLength = 8,
  onBackToLogin, backToLoginHref,
  hero, footer,
  className, style,
}: ResetPasswordPageProps) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const back = (backToLoginHref || onBackToLogin) && (
    <AuthSecondaryAction href={backToLoginHref} onClick={onBackToLogin}>Back To Login</AuthSecondaryAction>
  )

  const header = (
    <div className="mb-4 flex items-center gap-3">
      {logoSrc && (
        <span className="block shrink-0 rounded-lg bg-white leading-none shadow-[0_2px_10px_rgba(0,0,0,0.12)]">
          <img src={logoSrc} alt={logoAlt ?? projectName} style={{ width: logoSize, height: logoSize }} className="block" />
        </span>
      )}
      <div>
        <p className="m-0 text-sm font-bold tracking-[-0.01em] text-gray-900">{projectName}</p>
        {projectSubtitle && <p className="m-0 text-[10px] font-semibold uppercase tracking-[0.07em] text-gray-500">{projectSubtitle}</p>}
      </div>
    </div>
  )

  let body: React.ReactNode

  if (isValidating) {
    body = (
      <div className="px-0 pb-1 pt-2 text-center">
        <div className="mx-auto mb-3 flex justify-center"><LoadingSpinner size="md" /></div>
        <p className="text-xs text-gray-500">{validatingMessage}</p>
      </div>
    )
  } else if (isValid === false) {
    body = (
      <>
        <div className="px-0 pb-1 pt-2 text-center">
          <div aria-hidden="true" className="mx-auto mb-3 inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-red-100 text-red-600">
            <XCircle size={28} />
          </div>
          <p className="mb-1 text-sm font-semibold text-gray-900">{invalidMessage}</p>
          <p className="mb-[18px] text-xs leading-normal text-gray-500">{invalidSubMessage}</p>
        </div>
        {back && <div className="flex">{back}</div>}
      </>
    )
  } else if (isSuccess) {
    body = (
      <>
        <div className="px-0 pb-1 pt-2 text-center">
          <div aria-hidden="true" className="mx-auto mb-3 inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-green-100 text-green-700">
            <CheckCircle2 size={28} />
          </div>
          <p className="mb-1 text-sm font-semibold text-gray-900">{successMessage}</p>
          <p className="mb-[18px] text-xs leading-normal text-gray-500">{successSubMessage}</p>
        </div>
        {back && <div className="flex">{back}</div>}
      </>
    )
  } else {
    const handleSubmit = async (e: FormEvent) => {
      e.preventDefault()
      setLocalError(null)
      if (password.length < minPasswordLength) {
        setLocalError(`Password must be at least ${minPasswordLength} characters.`)
        return
      }
      if (password !== confirm) {
        setLocalError('Passwords do not match.')
        return
      }
      setSubmitting(true)
      try { await onSubmit(password) }
      catch (err) { setLocalError(err instanceof Error ? err.message : 'Reset failed') }
      finally { setSubmitting(false) }
    }

    const shownError = error ?? localError
    const loading = isLoading || submitting

    body = (
      <>
        <h1 className="mb-1.5 text-[clamp(22px,2.8vw,28px)] font-bold leading-[1.15] tracking-[-0.03em] text-gray-900">
          Reset Password
        </h1>
        <p className="mb-[clamp(16px,2.5vh,22px)] text-xs leading-normal text-gray-500">
          Choose a new password for your account.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          <FieldGroup label="New password" htmlFor="rp-password" required>
            <FieldShell>
              <input
                id="rp-password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setLocalError(null) }}
                placeholder="New password"
                autoComplete="new-password"
                className={`${fieldInputClass} pl-3`}
              />
              <ShowHideButton shown={showPass} onToggle={() => setShowPass((p) => !p)} />
            </FieldShell>
          </FieldGroup>

          <FieldGroup label="Confirm password" htmlFor="rp-confirm" required>
            <FieldShell>
              <input
                id="rp-confirm"
                type={showConfirm ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => { setConfirm(e.target.value); setLocalError(null) }}
                placeholder="Confirm password"
                autoComplete="new-password"
                className={`${fieldInputClass} pl-3`}
              />
              <ShowHideButton shown={showConfirm} onToggle={() => setShowConfirm((p) => !p)} />
            </FieldShell>
          </FieldGroup>

          {shownError && (
            <p className="m-0 text-xs font-semibold leading-[1.35] text-red-600" role="alert">{shownError}</p>
          )}

          <div className="mt-1 flex items-stretch gap-2.5">
            {back}
            <AuthSubmitButton loading={loading}>{loading ? 'Resetting…' : 'Reset Password'}</AuthSubmitButton>
          </div>
        </form>
      </>
    )
  }

  return (
    <AuthPageShell hero={hero} footer={footer} className={className} style={style}>
      <CardShell>
        {header}
        {body}
      </CardShell>
    </AuthPageShell>
  )
}
