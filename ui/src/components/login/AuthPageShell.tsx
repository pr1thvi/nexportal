'use client'

import React, { type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { LoginHeroPanel, type HeroPanelProps } from './LoginHeroPanel'
import { AuthPageFooter, type AuthFooterProps } from './AuthPageFooter'

export interface AuthPageShellProps {
  /** 'split' = hero left + content right (login/forgot/reset). 'register' = full-page static bg. */
  layout?: 'split' | 'register'
  /** Split layout only. Omitted → content stage centers full-width. */
  hero?: HeroPanelProps
  /** false hides the footer entirely. */
  footer?: AuthFooterProps | false
  /** Register layout: blurred background image (e.g. flag poster). */
  backgroundImageSrc?: string
  children: ReactNode
  className?: string
  style?: React.CSSProperties
}

/*
 * Shared shell for all auth pages.
 * Visual spec: nrai_template index.css .login-page/.login-stage (256-306),
 * .auth-register-* (1992-2120), responsive collapse at 768px (1437-1474).
 */
export function AuthPageShell({
  layout = 'split', hero, footer, backgroundImageSrc, children, className, style,
}: AuthPageShellProps) {
  const footerEl = footer === false ? null : <AuthPageFooter {...(footer ?? {})} />

  if (layout === 'register') {
    return (
      <div className={cn('relative flex min-h-dvh flex-col bg-[#f8f9fb]', className)} style={style}>
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          {backgroundImageSrc && (
            <div
              className="absolute -inset-[8%] scale-[1.08] bg-cover bg-center opacity-20 blur-[28px] brightness-[1.15] saturate-[0.85]"
              style={{ backgroundImage: `url(${backgroundImageSrc})` }}
            />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_12%_18%,var(--accent-soft,rgba(255,153,51,0.12))_0%,transparent_55%),radial-gradient(ellipse_70%_55%_at_88%_82%,var(--success-soft,rgba(19,136,8,0.1))_0%,transparent_50%),linear-gradient(165deg,#fdfdfe_0%,#f3f4f8_42%,#eef0f6_100%)]" />
          <div className="absolute inset-0 opacity-35 [background-image:radial-gradient(rgba(110,115,130,0.08)_0.6px,transparent_0.6px)] [background-size:20px_20px] [mask-image:linear-gradient(180deg,rgba(0,0,0,0.5)_0%,transparent_70%)]" />
        </div>
        <div
          data-tricolor
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-[linear-gradient(90deg,var(--accent,#FF9933)_0%,var(--accent,#FF9933)_33.33%,#fff_33.33%,#fff_66.66%,var(--success,#138808)_66.66%,var(--success,#138808)_100%)]"
        />
        <main className="relative z-[2] mx-auto w-full max-w-[min(960px,100%)] flex-1 px-[clamp(16px,4vw,28px)] py-[clamp(28px,4vh,48px)]">
          {children}
        </main>
        {footerEl && (
          <div className="relative z-[2] shrink-0 [&>footer]:border-gray-200/55 [&>footer]:bg-white/90 [&>footer]:backdrop-blur-[12px]">
            {footerEl}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn('grid h-dvh animate-[loginPageIn_0.5s_ease] grid-rows-[minmax(0,1fr)_auto] overflow-hidden bg-white', className)}
      style={style}
    >
      <div
        className={cn(
          'relative grid min-h-0 overflow-hidden',
          hero ? 'grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] max-md:grid-cols-1' : 'grid-cols-1',
        )}
      >
        {hero && <LoginHeroPanel {...hero} className="max-md:hidden" />}
        <div
          className={cn(
            'relative z-[2] flex min-h-0 items-center justify-center',
            hero
              ? '-ml-[12%] py-[clamp(16px,3vh,28px)] pl-[clamp(8px,2vw,24px)] pr-[clamp(20px,4vw,40px)] max-md:ml-0 max-md:p-4'
              : 'p-[clamp(16px,3vh,28px)]',
          )}
        >
          {children}
        </div>
      </div>
      {footerEl}
    </div>
  )
}
