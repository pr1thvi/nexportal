'use client'

import React, { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { AuthPageShell } from './AuthPageShell'
import type { HeroPanelProps } from './LoginHeroPanel'
import type { AuthFooterProps } from './AuthPageFooter'
import { RoleSelectSplash, type RoleOption } from './RoleSelectSplash'
import { GooglePlayBadge, AppStoreBadge } from './StoreBadges'
import {
  FieldGroup, FieldShell, fieldInputClass, ShowHideButton,
  AuthSubmitButton, AuthSecondaryAction,
} from './auth-primitives'

export interface LoginSubmitValues {
  identifier: string
  password: string
  remember: boolean
}

export interface LoginPageProps {
  /** Left hero panel content. Omitted → centered card, no hero. */
  hero?: HeroPanelProps
  /** Page footer. false hides it. */
  footer?: AuthFooterProps | false

  /** Card heading. */
  title?: string
  /** Image shown beside the title (e.g. anniversary badge). */
  titleBadgeSrc?: string
  /** Label of the first field. */
  identifierLabel?: string
  identifierType?: 'email' | 'text'
  identifierPlaceholder?: string

  /** Throw to show an error. Resolve { role: 'both' } (with roles set) to show the role splash. */
  onSubmit: (values: LoginSubmitValues) => Promise<void | { role?: string }>
  isLoading?: boolean
  error?: string | null
  submitLabel?: string

  showRemember?: boolean
  forgotPasswordHref?: string
  /** Secondary outline action, e.g. New Shooter ID Registration. */
  registerButton?: { label: string; href: string }
  /** App-store badges section under the form. */
  appBadges?: { label?: string; googlePlayHref?: string; appStoreHref?: string }

  /** Multi-role: shown when onSubmit resolves { role: 'both' }. */
  roles?: RoleOption[]
  onRoleSelect?: (role: string) => void
  roleSplash?: { logoSrc: string; projectName: string; message?: string }

  className?: string
  style?: React.CSSProperties
}

/*
 * Split-hero login page — port of nrai_template pages/LoginPage.jsx.
 * Card visual spec: index.css .login-form-card / .login-form-* (574-980).
 */
export function LoginPage({
  hero, footer,
  title = 'Sign in', titleBadgeSrc,
  identifierLabel = 'Email', identifierType = 'email', identifierPlaceholder = 'Email address',
  onSubmit, isLoading, error, submitLabel = 'Sign In',
  showRemember = true, forgotPasswordHref, registerButton, appBadges,
  roles, onRoleSelect, roleSplash,
  className, style,
}: LoginPageProps) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showRoleSplash, setShowRoleSplash] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    setSubmitting(true)
    try {
      const result = await onSubmit({ identifier, password, remember })
      if (result?.role === 'both' && roles && roles.length > 0) setShowRoleSplash(true)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Sign in failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (showRoleSplash && roles && roleSplash) {
    return (
      <RoleSelectSplash
        logoSrc={roleSplash.logoSrc}
        projectName={roleSplash.projectName}
        message={roleSplash.message}
        roles={roles}
        onSelect={(key) => onRoleSelect?.(key)}
      />
    )
  }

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
        <h1 className="mb-1.5 flex items-center justify-between gap-2.5 text-[clamp(22px,2.8vw,28px)] font-bold leading-[1.15] tracking-[-0.03em] text-gray-900">
          {title}
          {titleBadgeSrc && <img src={titleBadgeSrc} alt="" className="h-12 w-auto shrink-0 object-contain" />}
        </h1>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <FieldGroup label={identifierLabel} htmlFor="login-identifier" required>
            <FieldShell
              icon={(
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
            >
              <input
                id="login-identifier"
                type={identifierType}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={identifierPlaceholder}
                required
                className={fieldInputClass}
              />
            </FieldShell>
          </FieldGroup>

          <FieldGroup label="Password" htmlFor="login-password" required>
            <FieldShell
              icon={(
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              )}
            >
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className={fieldInputClass}
              />
              <ShowHideButton shown={showPass} onToggle={() => setShowPass((p) => !p)} />
            </FieldShell>
          </FieldGroup>

          {(showRemember || forgotPasswordHref) && (
            <div className="-mt-0.5 flex items-center justify-between text-xs">
              {showRemember ? (
                <label className="flex cursor-pointer select-none items-center gap-1.5 text-gray-500">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3.5 w-3.5 cursor-pointer accent-[var(--primary,#000080)]"
                  />
                  <span>Remember me</span>
                </label>
              ) : <span />}
              {forgotPasswordHref && (
                <a href={forgotPasswordHref} className="cursor-pointer text-xs font-medium text-primary no-underline hover:underline">
                  Forgot Password?
                </a>
              )}
            </div>
          )}

          {shownError && (
            <p className="m-0 text-xs font-semibold leading-[1.35] text-red-600" role="alert">{shownError}</p>
          )}

          <div className={cn('mt-1 flex items-stretch gap-2.5')}>
            {registerButton && (
              <AuthSecondaryAction href={registerButton.href}>{registerButton.label}</AuthSecondaryAction>
            )}
            <AuthSubmitButton loading={loading}>{loading ? 'Signing in…' : submitLabel}</AuthSubmitButton>
          </div>
        </form>

        {appBadges && (
          <div className="mt-4 border-t border-gray-100 pt-4">
            {appBadges.label && (
              <p className="m-0 mb-2.5 text-center text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                {appBadges.label}
              </p>
            )}
            <div className="flex items-center justify-center gap-2.5">
              {appBadges.googlePlayHref !== undefined && <GooglePlayBadge href={appBadges.googlePlayHref} />}
              {appBadges.appStoreHref !== undefined && <AppStoreBadge href={appBadges.appStoreHref} />}
            </div>
          </div>
        )}
      </motion.div>
    </AuthPageShell>
  )
}
