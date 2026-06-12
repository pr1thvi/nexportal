'use client'

import React, { type ReactNode } from 'react'
import { AuthPageShell } from './AuthPageShell'
import type { AuthFooterProps } from './AuthPageFooter'

export interface RegisterPageProps {
  /** Your registration form (use AuthStepper, CaptchaField and the form primitives). */
  children: ReactNode
  footer?: AuthFooterProps | false
  /** Blurred page background image (e.g. the flag poster). */
  backgroundImageSrc?: string
  className?: string
  style?: React.CSSProperties
}

/*
 * Full-page registration shell (static blurred bg + tricolor bar + footer).
 * The form content is consumer-supplied — the SDK ships the layout and the
 * building blocks (AuthStepper, CaptchaField, Input, Select, ...).
 */
export function RegisterPage({ children, footer, backgroundImageSrc, className, style }: RegisterPageProps) {
  return (
    <AuthPageShell layout="register" footer={footer} backgroundImageSrc={backgroundImageSrc} className={className} style={style}>
      {children}
    </AuthPageShell>
  )
}
