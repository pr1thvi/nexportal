import type { ScaffoldOptions } from './types'
import type { ResolvedAssets } from '../cli/assets'

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

/* Shared hero/footer literals used by login + forgot + reset pages. */
function heroLiteral(o: ScaffoldOptions, a: ResolvedAssets): string {
  const visitors = (o.visitorsText ?? 'Visitors 73,36,554').trim()
  return `{
        media: { videoSrc: '${a.heroVideo}', posterSrc: '${a.heroPoster}' },
        brand: { logoSrc: '${a.logo}', title: '${esc(o.projectName)}', subtitle: '${esc(o.projectDescription)}' },
${visitors ? `        visitorsText: '${esc(visitors)}',\n` : ''}        banner: { imageSrc: '${a.banner}', alt: 'Banner'${o.bannerHref ? `, href: '${esc(o.bannerHref)}'` : ''} },
        socialLinks: [
          { kind: 'whatsapp', href: '#', label: 'WhatsApp' },
          { kind: 'instagram', href: '#', label: 'Instagram' },
          { kind: 'facebook', href: '#', label: 'Facebook' },
          { kind: 'x', href: '#', label: 'X' },
        ],
        quote: 'Welcome to ${esc(o.projectName)} — secure access for members and administrators.',
      }`
}

function footerLiteral(o: ScaffoldOptions, a: ResolvedAssets): string {
  return `{
        copyright: \`Copyright © \${new Date().getFullYear()} ${esc(o.projectName)}. All rights reserved.\`,
        links: [
          { label: 'Privacy Policy', href: '#' },
          { label: 'Terms & Conditions', href: '#' },
          { label: 'Support', href: '#' },
        ],
        poweredBy: { logoSrc: '${a.poweredBy}', text: 'Powered by' },
      }`
}

export function genLoginPage(o: ScaffoldOptions, a: ResolvedAssets): string {
  return `'use client'

import { LoginPage } from '@lucifer91299/ui'
import { useRouter } from 'next/navigation'

export default function Login() {
  const router = useRouter()
  return (
    <LoginPage
      hero={${heroLiteral(o, a)}}
      footer={${footerLiteral(o, a)}}
      titleBadgeSrc="${a.titleBadge}"
      forgotPasswordHref="/forgot-password"
      registerButton={{ label: '${esc(o.registerLabel ?? 'New Registration')}', href: '/register' }}
      appBadges={{ label: 'Get the app', googlePlayHref: '#', appStoreHref: '#' }}
      onSubmit={async ({ identifier, password }) => {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: identifier.trim(), password }),
          credentials: 'include',
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Invalid credentials')
        router.replace('/dashboard')
      }}
    />
  )
}
`
}

export function genForgotPasswordPage(o: ScaffoldOptions, a: ResolvedAssets): string {
  return `'use client'

import { ForgotPasswordPage } from '@lucifer91299/ui'
import { useRouter } from 'next/navigation'

export default function ForgotPassword() {
  const router = useRouter()
  return (
    <ForgotPasswordPage
      hero={${heroLiteral(o, a)}}
      footer={${footerLiteral(o, a)}}
      backToLoginHref="/login"
      onBackToLogin={() => router.push('/login')}
      onSubmit={async ({ email }) => {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Could not send reset link')
      }}
    />
  )
}
`
}

export function genResetPasswordPage(o: ScaffoldOptions, a: ResolvedAssets): string {
  return `'use client'

import { ResetPasswordPage } from '@lucifer91299/ui'
import React, { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

function ResetPasswordContent() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const token        = searchParams.get('token') ?? ''

  const [isValidating, setIsValidating] = useState(true)
  const [isValid, setIsValid]           = useState(false)
  const [isLoading, setIsLoading]       = useState(false)
  const [error, setError]               = useState<string | null>(null)
  const [isSuccess, setIsSuccess]       = useState(false)

  // Validate token on mount
  useEffect(() => {
    if (!token) { setIsValidating(false); return }
    fetch(\`/api/auth/reset-password/validate?token=\${encodeURIComponent(token)}\`)
      .then(r => r.json())
      .then(d => setIsValid(d.valid === true))
      .catch(() => setIsValid(false))
      .finally(() => setIsValidating(false))
  }, [token])

  const handleSubmit = async (password: string) => {
    setError(null)
    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Could not reset password'); return }
      setIsSuccess(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <ResetPasswordPage
      projectName="${esc(o.projectName)}"
      projectSubtitle="Set a new password"
      logoSrc="${a.logo}"
      logoAlt="${esc(o.projectName)} logo"

      hero={${heroLiteral(o, a)}}
      footer={${footerLiteral(o, a)}}

      isValidating={isValidating}
      isValid={isValid}

      onSubmit={handleSubmit}
      isLoading={isLoading}
      error={error}
      isSuccess={isSuccess}

      minPasswordLength={6}

      validatingMessage="Checking reset link…"
      invalidMessage="Reset link expired"
      invalidSubMessage="This reset link is invalid, expired, or has already been used. Please request a new one."
      successMessage="Password updated"
      successSubMessage="Your password has been changed. You can now sign in with your new password."

      onBackToLogin={() => router.push('/login')}
      backToLoginHref="/login"
    />
  )
}

export default function ResetPassword() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  )
}
`
}

export function genRegisterPage(o: ScaffoldOptions, a: ResolvedAssets): string {
  return `'use client'

/* Example multi-step registration built on the SDK register shell.
   Replace the steps/fields with your real form. */
import { useState } from 'react'
import {
  RegisterPage, AuthStepper, CaptchaField, validateCaptchaInput, Input, Button,
} from '@lucifer91299/ui'

const STEPS = [
  { id: 1, title: 'Personal Details' },
  { id: 2, title: 'Address' },
  { id: 3, title: 'Review & Submit' },
]

export default function Register() {
  const [step, setStep] = useState(1)
  const [captcha, setCaptcha] = useState('')
  const [captchaCode, setCaptchaCode] = useState('')
  const [captchaError, setCaptchaError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length))
  const back = () => setStep((s) => Math.max(s - 1, 1))

  const submit = () => {
    const err = validateCaptchaInput(captcha, captchaCode)
    if (err) { setCaptchaError(err); return }
    setDone(true)
  }

  return (
    <RegisterPage backgroundImageSrc="${a.heroPoster}" footer={${footerLiteral(o, a)}}>
      <div className="mx-auto max-w-[720px] rounded-2xl border border-gray-200 bg-white/95 p-6 shadow-[0_4px_6px_rgba(0,0,0,0.06),0_24px_48px_rgba(0,0,0,0.12)] backdrop-blur-sm sm:p-8">
        <h1 className="mb-1 text-2xl font-bold tracking-[-0.02em] text-gray-900">Registration</h1>
        <p className="mb-6 text-xs text-gray-500">Create your account in three quick steps.</p>

        <AuthStepper steps={STEPS} currentStep={step} variant="full" className="mb-8" />

        {done ? (
          <p className="py-8 text-center text-sm font-semibold text-green-700">
            Registration submitted — check your email to continue.
          </p>
        ) : (
          <>
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="First name" placeholder="First name" />
                <Input label="Last name" placeholder="Last name" />
                <Input label="Email" type="email" placeholder="you@example.com" />
                <Input label="Phone" placeholder="+91" />
              </div>
            )}
            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Address line" placeholder="Street address" />
                <Input label="City" placeholder="City" />
                <Input label="State" placeholder="State" />
                <Input label="PIN code" placeholder="000000" />
              </div>
            )}
            {step === 3 && (
              <div className="max-w-sm">
                <CaptchaField
                  value={captcha}
                  onChange={(v) => { setCaptcha(v); setCaptchaError(null) }}
                  error={captchaError}
                  onCodeReady={setCaptchaCode}
                />
              </div>
            )}

            <div className="mt-8 flex justify-between">
              <Button variant="secondary" onClick={back} disabled={step === 1}>Back</Button>
              {step < STEPS.length
                ? <Button variant="primary" onClick={next}>Continue</Button>
                : <Button variant="primary" onClick={submit}>Submit</Button>}
            </div>
          </>
        )}
      </div>
    </RegisterPage>
  )
}
`
}
