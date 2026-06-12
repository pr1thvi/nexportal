# Auth Pages Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `@lucifer91299/ui`'s auth pages (login/forgot/register/reset) with the nrai_template split-hero design and modernize the `create-portal-app` boilerplate (Tailwind v4, asset prompts) so a fresh scaffold reproduces the design out of the box.

**Architecture:** SDK first (new shell + hero + card primitives, then each page, then deletions/exports), CLI second (options, bundled assets, template generators, prompts), end-to-end verification by regenerating `my-portal` last. All visuals are Tailwind v4 utilities over the SDK theme tokens (`--primary`, `--primary-soft`, `--primary-hover`, `--accent`, `--success`); the nrai reference's `--accent` (navy) maps to the SDK's `--primary`.

**Tech Stack:** React 19, Next 16 (consumer), Tailwind CSS v4, framer-motion 12, tsup, vitest + @testing-library/react + jsdom, @clack/prompts.

**Spec:** `docs/superpowers/specs/2026-06-12-auth-redesign-design.md`
**Reference app:** `F:\nrai template component\nrai_template` (pages/LoginPage.jsx, components/auth/*, CSS in src/index.css lines 256–1510 and 1992–2120)
**Branch:** `auth-redesign` (already checked out in `F:\nrai template component\nexportal`)

**Known deviations from spec (flag to user at completion):**
1. The register stepper ships as a NEW export `AuthStepper` instead of restyling `components/ui/Stepper.tsx` — the existing Stepper has an incompatible API (`label/current/orientation` + nav buttons) and is used by dashboard consumers; restyling it would break them.
2. `ResetPasswordPage` drops the particle-shell cosmetic props `ambientColors` and `backgroundGradient` (meaningless in the new design); all functional props are preserved.
3. Dark-mode (`[data-theme="dark"]`) rules in the reference CSS are NOT ported (SDK has no dark-mode system).
4. Container-query banner sizing (`45cqh`) is approximated with `max-h-[40vh]`.

**Working directory for all SDK tasks:** `F:\nrai template component\nexportal\ui`
**Working directory for all CLI tasks:** `F:\nrai template component\nexportal\create-portal-app`

---

## Phase A — SDK (`@lucifer91299/ui`)

### Task 1: Vitest bootstrap

The package has `"test": "vitest run"` plus vitest/jsdom/@testing-library/react in devDependencies, but **no config and no tests**.

**Files:**
- Create: `ui/vitest.config.ts`
- Create: `ui/src/test/setup.ts`
- Create: `ui/src/lib/cn.test.ts`

- [ ] **Step 1: Write vitest config**

```ts
// ui/vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
```

```ts
// ui/src/test/setup.ts
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// jsdom lacks canvas; CaptchaField calls getContext — return null so draw is a no-op.
HTMLCanvasElement.prototype.getContext = (() => null) as never
```

- [ ] **Step 2: Write a smoke test for the cn util**

```ts
// ui/src/lib/cn.test.ts
import { describe, it, expect } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('merges tailwind classes with later overrides winning', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })
})
```

- [ ] **Step 3: Run tests, verify pass**

Run (from `ui/`): `npm test`
Expected: 1 passed.

- [ ] **Step 4: Commit**

```bash
git add ui/vitest.config.ts ui/src/test/setup.ts ui/src/lib/cn.test.ts
git commit -m "test: bootstrap vitest with jsdom for ui package"
```

---

### Task 2: Shared auth form primitives

Internal building blocks reused by login/forgot/reset/captcha. Not exported from the package (register example in CLI uses `CaptchaField`/`AuthStepper`/existing `Input` instead).

**Files:**
- Create: `ui/src/components/login/auth-primitives.tsx`
- Create: `ui/src/components/login/auth-primitives.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/auth-primitives.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FieldGroup, FieldShell, AuthSubmitButton } from './auth-primitives'

describe('auth-primitives', () => {
  it('FieldGroup renders label, required mark and error', () => {
    render(
      <FieldGroup label="Email" htmlFor="e" required error="Required field">
        <input id="e" />
      </FieldGroup>,
    )
    expect(screen.getByText('Email')).toBeTruthy()
    expect(screen.getByText('*')).toBeTruthy()
    expect(screen.getByText('Required field')).toBeTruthy()
  })

  it('FieldShell applies error border class', () => {
    const { container } = render(<FieldShell error><input /></FieldShell>)
    expect((container.firstChild as HTMLElement).className).toContain('border-red-600')
  })

  it('AuthSubmitButton disables while loading', () => {
    render(<AuthSubmitButton loading>Sign In</AuthSubmitButton>)
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true)
  })
})
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/auth-primitives.test.tsx`
Expected: FAIL — cannot resolve `./auth-primitives`.

- [ ] **Step 3: Implement**

```tsx
// ui/src/components/login/auth-primitives.tsx
'use client'

import React, { type ReactNode } from 'react'
import { cn } from '../../lib/cn'

/* Visual spec source: nrai_template/src/index.css .login-field-* / .login-submit-btn /
   .login-register-btn. nrai --accent (navy) maps to SDK --primary tokens. */

export function RequiredMark() {
  return <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>
}

export function FieldGroup({
  label, htmlFor, required, error, children, className,
}: {
  label?: string
  htmlFor?: string
  required?: boolean
  error?: string | null
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-xs font-semibold tracking-[0.01em] text-gray-900">
          {label}
          {required && <RequiredMark />}
        </label>
      )}
      {children}
      {error && (
        <span className="mt-0.5 block text-xs font-semibold leading-[1.35] text-red-600">{error}</span>
      )}
    </div>
  )
}

/** Bordered field row: icon slot + input + trailing slot. */
export function FieldShell({
  icon, error, children, className,
}: {
  icon?: ReactNode
  error?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative flex items-center rounded-[10px] border bg-gray-50/80',
        'shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow,background] duration-150',
        'focus-within:border-primary focus-within:bg-white',
        'focus-within:shadow-[0_0_0_3px_var(--primary-soft,rgba(0,0,128,0.12)),0_2px_8px_rgba(0,0,0,0.06)]',
        error ? 'border-red-600' : 'border-gray-200',
        className,
      )}
    >
      {icon && <span className="flex shrink-0 items-center px-3 text-gray-400">{icon}</span>}
      {children}
    </div>
  )
}

/** className for the bare <input> inside FieldShell */
export const fieldInputClass =
  'min-w-0 flex-1 border-none bg-transparent py-[11px] pr-2.5 text-[13px] text-gray-900 outline-none placeholder:text-gray-400'

export function ShowHideButton({
  shown, onToggle,
}: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onToggle}
      className="shrink-0 cursor-pointer border-none bg-transparent px-3 text-[10px] font-bold tracking-[0.06em] text-primary hover:text-primary-hover"
    >
      {shown ? 'HIDE' : 'SHOW'}
    </button>
  )
}

export function AuthSubmitButton({
  children, loading, full, className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; full?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading || rest.disabled}
      className={cn(
        'min-w-0 flex-1 cursor-pointer whitespace-nowrap rounded-[10px] bg-primary px-3 py-3',
        'text-[13px] font-semibold tracking-[0.01em] text-white',
        'shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition duration-150',
        'hover:bg-primary-hover hover:shadow-[0_4px_14px_rgba(0,0,0,0.25)]',
        'active:scale-[0.99] disabled:cursor-default disabled:opacity-60',
        full && 'mt-1 w-full flex-none',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

const secondaryClass = cn(
  'flex min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[10px]',
  'border-[1.5px] border-gray-900 bg-white px-2.5 py-[11px] text-center text-xs font-semibold',
  'leading-[1.25] tracking-[0.01em] text-gray-900 no-underline transition duration-150',
  'hover:border-primary hover:bg-primary hover:text-white',
  'hover:shadow-[0_2px_8px_var(--primary-soft,rgba(0,0,128,0.12))] active:scale-[0.99]',
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2',
)

/** Outline secondary action (e.g. "New Shooter ID Registration"). Renders <a> with href, else <button>. */
export function AuthSecondaryAction({
  href, onClick, children, className,
}: { href?: string; onClick?: () => void; children: ReactNode; className?: string }) {
  if (href) {
    return <a href={href} className={cn(secondaryClass, className)}>{children}</a>
  }
  return (
    <button type="button" onClick={onClick} className={cn(secondaryClass, className)}>
      {children}
    </button>
  )
}
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run src/components/login/auth-primitives.test.tsx`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add ui/src/components/login/auth-primitives.tsx ui/src/components/login/auth-primitives.test.tsx
git commit -m "feat: shared auth form primitives (nrai design language)"
```

---

### Task 3: CaptchaField

Faithful TS port of `nrai_template/src/components/auth/CaptchaField.jsx`. Exported.

**Files:**
- Create: `ui/src/components/login/CaptchaField.tsx`
- Create: `ui/src/components/login/CaptchaField.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/CaptchaField.test.tsx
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
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/CaptchaField.test.tsx`
Expected: FAIL — cannot resolve `./CaptchaField`.

- [ ] **Step 3: Implement**

```tsx
// ui/src/components/login/CaptchaField.tsx
'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { FieldGroup, fieldInputClass } from './auth-primitives'

/*
 * Visual captcha (canvas-drawn 5-digit code, click image to refresh).
 *
 * SECURITY NOTE: this is a client-side UX deterrent ONLY — the expected code
 * lives in browser memory and validation happens in JS. It does not protect
 * against bots. Do real verification (e.g. a server captcha) in your submit
 * handler if you need actual protection.
 */

function randomCode() {
  return String(Math.floor(10000 + Math.random() * 90000))
}

function drawCaptcha(canvas: HTMLCanvasElement, code: string) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#f8f9fb'
  ctx.fillRect(0, 0, w, h)

  for (let i = 0; i < 6; i += 1) {
    ctx.strokeStyle = `rgba(30, 80, 160, ${0.15 + Math.random() * 0.25})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, Math.random() * h)
    ctx.lineTo(w, Math.random() * h)
    ctx.stroke()
  }

  const chars = code.split('')
  const gap = w / (chars.length + 1)
  chars.forEach((ch, i) => {
    ctx.save()
    ctx.font = `bold ${16 + Math.floor(Math.random() * 4)}px Georgia, serif`
    ctx.fillStyle = `hsl(${210 + Math.random() * 30}, 55%, ${32 + Math.random() * 12}%)`
    ctx.translate(gap * (i + 1), h / 2 + (Math.random() * 6 - 3))
    ctx.rotate((Math.random() - 0.5) * 0.35)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(ch, 0, 0)
    ctx.restore()
  })
}

export interface CaptchaFieldProps {
  value: string
  onChange: (value: string) => void
  /** Receives the currently displayed code (on mount and every refresh). */
  onCodeReady?: (code: string) => void
  error?: string | null
  label?: string
  className?: string
}

export function CaptchaField({
  value, onChange, onCodeReady, error, label = 'Captcha', className,
}: CaptchaFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [code, setCode] = useState(() => randomCode())

  const refresh = useCallback(() => {
    const next = randomCode()
    setCode(next)
    onChange('')
    onCodeReady?.(next)
  }, [onChange, onCodeReady])

  useEffect(() => { onCodeReady?.(code) }, [code, onCodeReady])
  useEffect(() => { if (canvasRef.current) drawCaptcha(canvasRef.current, code) }, [code])

  return (
    <FieldGroup label={label} htmlFor="captcha-input" required error={error} className={className}>
      <div className="grid grid-cols-[minmax(120px,38%)_minmax(0,1fr)] items-stretch max-[520px]:grid-cols-1">
        <button
          type="button"
          onClick={refresh}
          title="Refresh captcha"
          aria-label="Refresh captcha"
          className={cn(
            'flex min-h-[42px] cursor-pointer items-center justify-center overflow-hidden',
            'rounded-l-[10px] border border-r-0 bg-gray-50/80 transition-colors hover:border-primary',
            'max-[520px]:rounded-[10px] max-[520px]:border-r',
            error ? 'border-red-600' : 'border-gray-200',
          )}
        >
          <canvas ref={canvasRef} width={180} height={42} className="block h-[42px] w-full" />
        </button>
        <div
          className={cn(
            'flex items-center rounded-r-[10px] border bg-gray-50/80 transition-colors',
            'focus-within:border-primary focus-within:bg-white',
            'max-[520px]:mt-1.5 max-[520px]:rounded-[10px]',
            error ? 'border-red-600' : 'border-gray-200',
          )}
        >
          <input
            id="captcha-input"
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 5))}
            placeholder="CAPTCHA"
            autoComplete="off"
            className={cn(fieldInputClass, 'pl-3 tracking-[0.06em]')}
          />
        </div>
      </div>
    </FieldGroup>
  )
}

/** Client-side check of the captcha input. Returns an error message or null. */
export function validateCaptchaInput(input: string, expectedCode: string): string | null {
  if (!input.trim()) return 'Please enter valid captcha code.'
  if (!/^\d{5}$/.test(input.trim())) return 'Please enter valid captcha code.'
  if (input.trim() !== expectedCode) return 'Sorry, the CAPTCHA code entered was incorrect!'
  return null
}
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run src/components/login/CaptchaField.test.tsx`
Expected: 5 passed.

- [ ] **Step 5: Commit**

```bash
git add ui/src/components/login/CaptchaField.tsx ui/src/components/login/CaptchaField.test.tsx
git commit -m "feat: CaptchaField visual captcha (port of nrai_template)"
```

---

### Task 4: AuthPageFooter

Port of `nrai_template/src/components/auth/AuthPageFooter.jsx`, prop-driven per spec 3.10.

**Files:**
- Create: `ui/src/components/login/AuthPageFooter.tsx`
- Create: `ui/src/components/login/AuthPageFooter.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/AuthPageFooter.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthPageFooter } from './AuthPageFooter'

describe('AuthPageFooter', () => {
  it('renders copyright, links and powered-by', () => {
    render(
      <AuthPageFooter
        copyright="Copyright © 2026 ACME. All rights reserved."
        links={[{ label: 'Privacy Policy', href: '/privacy' }, { label: 'Support', href: '/support' }]}
        poweredBy={{ logoSrc: '/sts.svg', text: 'Powered by' }}
      />,
    )
    expect(screen.getByText(/ACME/)).toBeTruthy()
    expect(screen.getByText('Privacy Policy')).toBeTruthy()
    expect(screen.getByText('Powered by')).toBeTruthy()
  })

  it('hides sections when props omitted', () => {
    const { container } = render(<AuthPageFooter links={[]} />)
    expect(container.querySelectorAll('a').length).toBe(0)
    expect(container.textContent).toBe('')
  })
})
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/AuthPageFooter.test.tsx`
Expected: FAIL — cannot resolve `./AuthPageFooter`.

- [ ] **Step 3: Implement**

```tsx
// ui/src/components/login/AuthPageFooter.tsx
'use client'

import React from 'react'
import { cn } from '../../lib/cn'

export interface AuthFooterProps {
  /** Rendered verbatim; line hidden if omitted. */
  copyright?: string
  /** Pipe-separated link row. */
  links?: Array<{ label: string; href: string }>
  poweredBy?: { logoSrc: string; text?: string; href?: string }
  className?: string
}

/* Visual spec: nrai_template .login-site-footer (index.css:596-674, mobile 1462-1473) */
export function AuthPageFooter({ copyright, links, poweredBy, className }: AuthFooterProps) {
  const powered = poweredBy && (
    <span className="flex items-center gap-1.5 whitespace-nowrap text-[10px] font-medium tracking-[0.03em] text-gray-500 [grid-area:powered] self-end justify-self-end">
      <span>{poweredBy.text ?? 'Powered by'}</span>
      <img src={poweredBy.logoSrc} alt="" className="h-[18px] w-auto object-contain opacity-65" />
    </span>
  )

  return (
    <footer
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1',
        "[grid-template-areas:'copy_powered'_'links_powered']",
        'border-t border-gray-200 bg-gray-50 px-[clamp(16px,3vw,24px)] py-[clamp(10px,1.8vh,14px)]',
        "max-md:grid-cols-1 max-md:gap-y-2 max-md:[grid-template-areas:'copy'_'links'_'powered']",
        className,
      )}
    >
      {copyright && (
        <div className="text-[10px] font-semibold leading-[1.35] tracking-[0.01em] text-gray-600 [grid-area:copy]">
          {copyright}
        </div>
      )}
      {links && links.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[9.5px] leading-[1.45] text-gray-500 [grid-area:links]">
          {links.map((link, i) => (
            <span key={link.label} className="inline-flex items-center gap-1.5">
              {i > 0 && <span aria-hidden="true" className="text-[0.9em] opacity-45">|</span>}
              <a href={link.href} className="text-gray-500 no-underline hover:text-gray-900 hover:underline">
                {link.label}
              </a>
            </span>
          ))}
        </div>
      )}
      {powered}
    </footer>
  )
}
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run src/components/login/AuthPageFooter.test.tsx`
Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add ui/src/components/login/AuthPageFooter.tsx ui/src/components/login/AuthPageFooter.test.tsx
git commit -m "feat: AuthPageFooter (port of nrai_template footer)"
```

---

### Task 5: LoginHeroPanel

Slot-based hero per spec 3.3. Port of `LoginHeroPanel.jsx` + CSS `.login-hero-*` (index.css:309–559).

**Files:**
- Create: `ui/src/components/login/LoginHeroPanel.tsx`
- Create: `ui/src/components/login/LoginHeroPanel.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/LoginHeroPanel.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoginHeroPanel } from './LoginHeroPanel'

describe('LoginHeroPanel', () => {
  it('renders brand, visitors, banner, social and quote when provided', () => {
    render(
      <LoginHeroPanel
        media={{ posterSrc: '/p.png', videoSrc: '/v.mp4' }}
        brand={{ logoSrc: '/l.svg', title: 'NRAI', subtitle: 'National Rifle Association of India' }}
        visitorsText="Visitors 73,36,554"
        banner={{ imageSrc: '/b.jpg', alt: 'SLI banner', href: 'https://example.com' }}
        socialLinks={[{ kind: 'whatsapp', href: '#', label: 'WhatsApp' }]}
        quote="Welcome to NRAI"
      />,
    )
    expect(screen.getByText('NRAI')).toBeTruthy()
    expect(screen.getByText('Visitors 73,36,554')).toBeTruthy()
    expect(screen.getByAltText(/SLI banner/)).toBeTruthy()
    expect(screen.getByLabelText('WhatsApp')).toBeTruthy()
    expect(screen.getByText('Welcome to NRAI')).toBeTruthy()
  })

  it('hides every optional section when omitted', () => {
    const { container } = render(<LoginHeroPanel media={{ posterSrc: '/p.png' }} />)
    expect(container.querySelector('video')).toBeNull()  // no videoSrc → poster img only
    expect(container.querySelectorAll('a').length).toBe(0)
    expect(container.querySelector('p')).toBeNull()
  })
})
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/LoginHeroPanel.test.tsx`
Expected: FAIL — cannot resolve `./LoginHeroPanel`.

- [ ] **Step 3: Implement**

```tsx
// ui/src/components/login/LoginHeroPanel.tsx
'use client'

import React, { type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface HeroSocialLink {
  kind: 'whatsapp' | 'instagram' | 'facebook' | 'x' | 'custom'
  href: string
  label: string
  /** Required when kind === 'custom'. */
  icon?: ReactNode
}

export interface HeroPanelProps {
  /** Background media. videoSrc optional — poster-only fallback. */
  media?: { videoSrc?: string; posterSrc: string }
  brand?: { logoSrc: string; title: string; subtitle?: string }
  /** e.g. "Visitors 73,36,554" — pill at top right. */
  visitorsText?: string
  banner?: { imageSrc: string; alt: string; href?: string }
  socialLinks?: HeroSocialLink[]
  quote?: string
  className?: string
}

/* Brand colors per reference .login-hero-sli-social-* */
const SOCIAL_COLORS: Record<string, string> = {
  whatsapp: '#25d366', instagram: '#e1306c', facebook: '#1877f2', x: '#000000',
}

/* Icon paths copied from nrai_template LoginHeroPanel.jsx */
const SOCIAL_PATHS: Record<string, { d: string; size: number }> = {
  whatsapp: { size: 14, d: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.884 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z' },
  instagram: { size: 14, d: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z' },
  facebook: { size: 14, d: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' },
  x: { size: 13, d: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
}

function SocialIcon({ link }: { link: HeroSocialLink }) {
  if (link.kind === 'custom') return <>{link.icon}</>
  const p = SOCIAL_PATHS[link.kind]
  return (
    <svg viewBox="0 0 24 24" width={p.size} height={p.size} aria-hidden="true">
      <path fill="currentColor" d={p.d} />
    </svg>
  )
}

/*
 * Left hero panel of the split auth layout.
 * Visual spec: nrai_template index.css .login-hero-* (lines 309-559).
 */
export function LoginHeroPanel({
  media, brand, visitorsText, banner, socialLinks, quote, className,
}: HeroPanelProps) {
  return (
    <div
      className={cn(
        'pointer-events-none relative z-[1] flex flex-col justify-between overflow-hidden',
        'px-[clamp(28px,4vw,48px)] py-[clamp(28px,4vh,44px)]',
        '[clip-path:polygon(0_0,100%_0,78%_100%,0_100%)]',
        'bg-[linear-gradient(165deg,rgba(28,33,58,0.12)_0%,rgba(19,23,40,0.22)_55%,rgba(13,16,28,0.38)_100%)]',
        className,
      )}
    >
      {/* media */}
      {media?.videoSrc ? (
        <video
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center brightness-[1.32] saturate-[1.06]"
          autoPlay loop muted playsInline
          poster={media.posterSrc}
          aria-hidden="true"
        >
          <source src={media.videoSrc} type="video/mp4" />
        </video>
      ) : media ? (
        <img
          src={media.posterSrc}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center brightness-[1.32] saturate-[1.06]"
        />
      ) : null}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(20,24,38,0.04)_0%,rgba(20,24,38,0)_40%,rgba(13,16,28,0.28)_100%)]"
      />

      {/* top: brand + visitors */}
      <div className="relative z-[2] flex items-center gap-3.5">
        {brand && (
          <>
            <span className="block shrink-0 rounded-lg bg-white leading-none shadow-[0_2px_10px_rgba(0,0,0,0.12)]">
              <img src={brand.logoSrc} alt={brand.title} className="block h-[52px] w-[52px]" />
            </span>
            <div>
              <p className="m-0 mb-0.5 text-[clamp(26px,3.2vw,34px)] font-extrabold leading-[1.05] tracking-[0.08em] text-white">
                {brand.title}
              </p>
              {brand.subtitle && (
                <p className="m-0 max-w-[220px] text-[10px] font-semibold uppercase leading-[1.35] tracking-[0.07em] text-white/85">
                  {brand.subtitle}
                </p>
              )}
            </div>
          </>
        )}
        {visitorsText && (
          <p className="m-0 ml-auto whitespace-nowrap rounded-full bg-black/20 px-2.5 py-1 text-[clamp(11px,1.3vw,14px)] font-extrabold tracking-[0.02em] text-white backdrop-blur-[6px] [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
            {visitorsText}
          </p>
        )}
      </div>

      {/* center: banner + social */}
      {(banner || (socialLinks && socialLinks.length > 0)) && (
        <div className="relative z-[2] flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-[clamp(8px,1.4vh,14px)] self-stretch overflow-hidden px-[clamp(4px,1vw,8px)] py-[clamp(4px,1vh,12px)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[6%] -inset-y-[8%] -z-[1] rounded-2xl bg-[radial-gradient(ellipse_90%_80%_at_50%_50%,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_72%)]"
          />
          {banner && (
            <div className="relative flex w-full min-h-0 flex-col items-center">
              {banner.href ? (
                <a
                  href={banner.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto block w-full leading-none transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:drop-shadow-[0_12px_28px_rgba(0,0,0,0.32)]"
                >
                  <img src={banner.imageSrc} alt={banner.alt} loading="eager" decoding="async"
                    className="mx-auto block h-auto max-h-[40vh] w-auto max-w-full object-contain object-center" />
                </a>
              ) : (
                <img src={banner.imageSrc} alt={banner.alt}
                  className="mx-auto block h-auto max-h-[40vh] w-auto max-w-full object-contain object-center" />
              )}
            </div>
          )}
          {socialLinks && socialLinks.length > 0 && (
            <div className="flex items-center justify-center gap-2.5 pt-0.5" aria-label="Social links">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  aria-label={link.label}
                  className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.2)] transition-transform duration-150 hover:scale-[1.08]"
                  style={{ color: SOCIAL_COLORS[link.kind] ?? 'currentColor' }}
                >
                  <SocialIcon link={link} />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* bottom: quote */}
      {quote && (
        <div className="relative z-[2] max-w-[min(420px,90%)] pb-[clamp(8px,2vh,20px)]">
          <p className="m-0 text-[clamp(16px,2vw,22px)] font-semibold leading-[1.35] tracking-[-0.01em] text-white/95">
            {quote}
          </p>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run src/components/login/LoginHeroPanel.test.tsx`
Expected: 2 passed.

- [ ] **Step 5: Commit**

```bash
git add ui/src/components/login/LoginHeroPanel.tsx ui/src/components/login/LoginHeroPanel.test.tsx
git commit -m "feat: LoginHeroPanel slot-based hero (port of nrai_template)"
```

---

### Task 6: AuthPageShell rewrite (split + register)

**Replaces** the particle shell with the nrai layouts. Same export name, new props. The old file content is fully overwritten.

**Files:**
- Rewrite: `ui/src/components/login/AuthPageShell.tsx`
- Create: `ui/src/components/login/AuthPageShell.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/AuthPageShell.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthPageShell } from './AuthPageShell'

describe('AuthPageShell', () => {
  it('split layout renders hero + children + footer', () => {
    render(
      <AuthPageShell
        hero={{ brand: { logoSrc: '/l.svg', title: 'NRAI' } }}
        footer={{ copyright: '© 2026 NRAI' }}
      >
        <div>card-content</div>
      </AuthPageShell>,
    )
    expect(screen.getByText('NRAI')).toBeTruthy()
    expect(screen.getByText('card-content')).toBeTruthy()
    expect(screen.getByText('© 2026 NRAI')).toBeTruthy()
  })

  it('footer={false} hides the footer', () => {
    const { container } = render(
      <AuthPageShell footer={false}><div>x</div></AuthPageShell>,
    )
    expect(container.querySelector('footer')).toBeNull()
  })

  it('register layout renders tricolor bar and centered main', () => {
    const { container } = render(
      <AuthPageShell layout="register"><div>reg-form</div></AuthPageShell>,
    )
    expect(screen.getByText('reg-form')).toBeTruthy()
    expect(container.querySelector('[data-tricolor]')).toBeTruthy()
  })
})
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/AuthPageShell.test.tsx`
Expected: FAIL — current AuthPageShell has no `hero`/`layout` props (type error / missing rendering).

- [ ] **Step 3: Replace the file entirely**

```tsx
// ui/src/components/login/AuthPageShell.tsx  (FULL REPLACEMENT of the particle shell)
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
```

- [ ] **Step 4: Add the page fade-in keyframe to the SDK stylesheet**

Append to `ui/src/styles/components.css`:

```css
/* Auth shell entrance (nrai_template loginPageIn) */
@keyframes loginPageIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

- [ ] **Step 5: Run test, verify pass**

Run: `npx vitest run src/components/login/AuthPageShell.test.tsx`
Expected: 3 passed. (Other suites still pass: `npm test` — note `LoginPage`/`Register`/etc. still import the OLD shell props and will be type-broken until Tasks 7–11; vitest only compiles imported files, so unrelated suites stay green. `npm run typecheck` is expected RED from this task until Task 12.)

- [ ] **Step 6: Commit**

```bash
git add ui/src/components/login/AuthPageShell.tsx ui/src/components/login/AuthPageShell.test.tsx ui/src/styles/components.css
git commit -m "feat!: AuthPageShell rewritten as nrai split/register layouts"
```

---

### Task 7: StoreBadges + new LoginPage

**Files:**
- Create: `ui/src/components/login/StoreBadges.tsx`
- Rewrite: `ui/src/components/login/LoginPage.tsx` (full replacement; the old animated implementation including its internal `RoleSelectSplashView` is deleted)
- Create: `ui/src/components/login/LoginPage.test.tsx`

- [ ] **Step 1: Implement StoreBadges**

```tsx
// ui/src/components/login/StoreBadges.tsx
'use client'

import React from 'react'

/* App-store badges, port of nrai_template StoreBadges.jsx. */

const badgeClass =
  'inline-flex items-center gap-2 rounded-[10px] border border-gray-900 bg-white px-2.5 py-1.5 no-underline transition hover:bg-gray-50'

export function GooglePlayBadge({ href = '#' }: { href?: string }) {
  return (
    <a href={href} className={badgeClass} aria-label="Get it on Google Play">
      <svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <path fill="none" d="M0,0h40v40H0V0z" />
        <g>
          <path d="M19.7,19.2L4.3,35.3c0,0,0,0,0,0c0.5,1.7,2.1,3,4,3c0.8,0,1.5-0.2,2.1-0.6l0,0l17.4-9.9L19.7,19.2z" fill="#EA4335" />
          <path d="M35.3,16.4L35.3,16.4l-7.5-4.3l-8.4,7.4l8.5,8.3l7.5-4.2c1.3-0.7,2.2-2.1,2.2-3.6C37.5,18.5,36.6,17.1,35.3,16.4z" fill="#FBBC04" />
          <path d="M4.3,4.7C4.2,5,4.2,5.4,4.2,5.8v28.5c0,0.4,0,0.7,0.1,1.1l16-15.7L4.3,4.7z" fill="#4285F4" />
          <path d="M19.8,20l8-7.9L10.5,2.3C9.9,1.9,9.1,1.7,8.3,1.7c-1.9,0-3.6,1.3-4,3c0,0,0,0,0,0L19.8,20z" fill="#34A853" />
        </g>
      </svg>
      <span className="flex flex-col leading-tight">
        <span className="text-[8px] font-semibold uppercase tracking-wide text-gray-500">GET IT ON</span>
        <span className="text-[13px] font-bold text-gray-900">Google Play</span>
      </span>
    </a>
  )
}

export function AppStoreBadge({ href = '#' }: { href?: string }) {
  return (
    <a href={href} className={badgeClass} aria-label="Download on the App Store">
      <svg viewBox="0 0 24 24" width="20" height="24" aria-hidden="true" fill="currentColor" className="text-gray-900">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
      </svg>
      <span className="flex flex-col leading-tight">
        <span className="text-[8px] font-semibold uppercase tracking-wide text-gray-500">Download on the</span>
        <span className="text-[13px] font-bold text-gray-900">App Store</span>
      </span>
    </a>
  )
}
```

- [ ] **Step 2: Write failing LoginPage test**

```tsx
// ui/src/components/login/LoginPage.test.tsx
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
```

- [ ] **Step 3: Run test, verify it fails**

Run: `npx vitest run src/components/login/LoginPage.test.tsx`
Expected: FAIL — old LoginPage requires `projectName`/`logoSrc` props and has no remember/SHOW behavior.

- [ ] **Step 4: Replace LoginPage.tsx entirely**

```tsx
// ui/src/components/login/LoginPage.tsx  (FULL REPLACEMENT)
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
```

- [ ] **Step 5: Run test, verify pass**

Run: `npx vitest run src/components/login/LoginPage.test.tsx`
Expected: 5 passed.

- [ ] **Step 6: Commit**

```bash
git add ui/src/components/login/StoreBadges.tsx ui/src/components/login/LoginPage.tsx ui/src/components/login/LoginPage.test.tsx
git commit -m "feat!: LoginPage replaced with nrai split-hero design"
```

---

### Task 8: RoleSelectSplash restyle

Same props, visuals aligned to the new card language (rounded-2xl, gray-200 borders, primary tokens, no inline mouse handlers).

**Files:**
- Rewrite: `ui/src/components/login/RoleSelectSplash.tsx`

- [ ] **Step 1: Replace the component body** (props unchanged)

```tsx
// ui/src/components/login/RoleSelectSplash.tsx  (FULL REPLACEMENT)
'use client'

import React, { type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface RoleOption {
  key: string
  label: string
  description: string
  icon: ReactNode
}

export interface RoleSelectSplashProps {
  logoSrc: string
  logoAlt?: string
  projectName: string
  message?: string
  roles: RoleOption[]
  onSelect: (roleKey: string) => void
  className?: string
  style?: React.CSSProperties
}

export function RoleSelectSplash({
  logoSrc, logoAlt, projectName,
  message = 'You have multiple roles. Choose how to continue.',
  roles, onSelect, className, style,
}: RoleSelectSplashProps) {
  return (
    <div className={cn('flex min-h-dvh items-center justify-center bg-gray-50 p-4', className)} style={style}>
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 inline-block rounded-lg bg-white p-1 leading-none shadow-[0_2px_10px_rgba(0,0,0,0.12)]">
            <img src={logoSrc} alt={logoAlt ?? projectName} className="block h-12 w-12" />
          </span>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-gray-900">{projectName}</h1>
          <p className="mt-1 text-[13px] text-gray-500">{message}</p>
        </div>

        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_4px_6px_rgba(0,0,0,0.06),0_24px_48px_rgba(0,0,0,0.12)]">
          {roles.map((role) => (
            <button
              key={role.key}
              onClick={() => onSelect(role.key)}
              className="flex w-full cursor-pointer items-center gap-4 rounded-[10px] border border-gray-200 bg-gray-50/60 p-4 text-left transition hover:border-primary hover:bg-white hover:shadow-[0_0_0_3px_var(--primary-soft,rgba(0,0,128,0.12))]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                {role.icon}
              </span>
              <span>
                <span className="block text-[13px] font-semibold text-gray-900">{role.label}</span>
                <span className="mt-0.5 block text-xs text-gray-500">{role.description}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify suites still pass**

Run: `npm test`
Expected: all suites pass (LoginPage test exercises the splash through the multi-role flow).

- [ ] **Step 3: Commit**

```bash
git add ui/src/components/login/RoleSelectSplash.tsx
git commit -m "feat: restyle RoleSelectSplash to nrai design language"
```

---

### Task 9: ForgotPasswordPage rebuild

New API per spec 3.5. Full replacement of the particle-shell version.

**Files:**
- Rewrite: `ui/src/components/login/ForgotPasswordPage.tsx`
- Create: `ui/src/components/login/ForgotPasswordPage.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/ForgotPasswordPage.test.tsx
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
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/ForgotPasswordPage.test.tsx`
Expected: FAIL — old component has a different required-prop API.

- [ ] **Step 3: Replace the file entirely**

```tsx
// ui/src/components/login/ForgotPasswordPage.tsx  (FULL REPLACEMENT)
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
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run src/components/login/ForgotPasswordPage.test.tsx`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add ui/src/components/login/ForgotPasswordPage.tsx ui/src/components/login/ForgotPasswordPage.test.tsx
git commit -m "feat!: ForgotPasswordPage rebuilt on split shell with captcha"
```

---

### Task 10: ResetPasswordPage restyle

Preserve the functional prop contract (see old interface at the previous `ResetPasswordPage.tsx:49-135`); drop only `ambientColors` and `backgroundGradient`. Four states: validating / invalid / form / success.

**Files:**
- Rewrite: `ui/src/components/login/ResetPasswordPage.tsx`
- Create: `ui/src/components/login/ResetPasswordPage.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/ResetPasswordPage.test.tsx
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
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/ResetPasswordPage.test.tsx`
Expected: FAIL (old component imports the deleted shell API / different markup).

- [ ] **Step 3: Replace the file entirely**

```tsx
// ui/src/components/login/ResetPasswordPage.tsx  (FULL REPLACEMENT)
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
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run src/components/login/ResetPasswordPage.test.tsx`
Expected: 4 passed.

- [ ] **Step 5: Commit**

```bash
git add ui/src/components/login/ResetPasswordPage.tsx ui/src/components/login/ResetPasswordPage.test.tsx
git commit -m "feat!: ResetPasswordPage restyled to split-shell design"
```

---

### Task 11: AuthStepper + RegisterPage

`AuthStepper` is the nrai login-stepper (compact + full variants, `{id, title, description?}` steps). `RegisterPage` becomes a thin register-layout wrapper.

**Files:**
- Create: `ui/src/components/login/AuthStepper.tsx`
- Rewrite: `ui/src/components/login/RegisterPage.tsx` (full replacement)
- Create: `ui/src/components/login/AuthStepper.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// ui/src/components/login/AuthStepper.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AuthStepper } from './AuthStepper'
import { RegisterPage } from './RegisterPage'

const steps = [
  { id: 1, title: 'Personal' },
  { id: 2, title: 'Address' },
  { id: 3, title: 'Review' },
]

describe('AuthStepper', () => {
  it('compact variant shows step count and current title', () => {
    render(<AuthStepper steps={steps} currentStep={2} />)
    expect(screen.getByText('Step 2 of 3')).toBeTruthy()
    expect(screen.getAllByText('Address').length).toBeGreaterThan(0)
  })

  it('marks done steps with a check and active step with aria-current', () => {
    const { container } = render(<AuthStepper steps={steps} currentStep={2} variant="full" />)
    expect(container.querySelector('[aria-current="step"]')).toBeTruthy()
  })
})

describe('RegisterPage', () => {
  it('renders children inside the register shell', () => {
    render(<RegisterPage footer={false}><div>my-form</div></RegisterPage>)
    expect(screen.getByText('my-form')).toBeTruthy()
  })
})
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run src/components/login/AuthStepper.test.tsx`
Expected: FAIL — `AuthStepper` does not exist.

- [ ] **Step 3: Implement AuthStepper**

```tsx
// ui/src/components/login/AuthStepper.tsx
'use client'

import React, { Fragment } from 'react'
import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface AuthStep {
  id: number
  title: string
  description?: string
}

export interface AuthStepperProps {
  steps: AuthStep[]
  currentStep: number
  /** compact = card header (count + track + dots); full = wide nodes with connectors. */
  variant?: 'compact' | 'full'
  className?: string
}

/* Port of nrai_template components/auth/Stepper.jsx (.login-stepper-*, index.css:1178-1345). */
export function AuthStepper({ steps, currentStep, variant = 'compact', className }: AuthStepperProps) {
  const total = steps.length
  const progress = total <= 1 ? 100 : ((currentStep - 1) / (total - 1)) * 100
  const current = steps.find((s) => s.id === currentStep)

  return (
    <div className={cn('w-full', className)}>
      {variant === 'compact' && (
        <>
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.06em] text-gray-400">
              Step {currentStep} of {total}
            </span>
            <span className="font-semibold text-gray-900">{current?.title}</span>
          </div>
          <div aria-hidden="true" className="mb-3 h-1 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
          </div>
        </>
      )}

      <div
        aria-label="Form progress"
        className={cn(
          'flex items-start',
          variant === 'full' ? 'w-full justify-between gap-0' : 'justify-between gap-1',
        )}
      >
        {steps.map((step, index) => {
          const done = currentStep > step.id
          const active = currentStep === step.id
          const isFirst = index === 0
          const isLast = index === steps.length - 1
          return (
            <Fragment key={step.id}>
              {variant === 'full' && index > 0 && (
                <div
                  aria-hidden="true"
                  className={cn('mt-[15px] h-[2px] min-w-4 flex-1 rounded-full', done ? 'bg-primary' : 'bg-gray-200')}
                />
              )}
              <div
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1',
                  variant === 'full' && !isFirst && !isLast && 'text-center',
                  variant === 'full' && isFirst && 'items-start text-left',
                  variant === 'full' && isLast && 'items-end text-right',
                )}
              >
                <span
                  className={cn(
                    'flex items-center justify-center rounded-full border text-[11px] font-bold transition-colors',
                    variant === 'full' ? 'h-8 w-8' : 'h-7 w-7',
                    done && 'border-primary bg-primary text-white',
                    active && 'border-primary bg-primary-soft text-primary',
                    !done && !active && 'border-gray-200 bg-white text-gray-400',
                  )}
                >
                  {done ? <Check size={variant === 'full' ? 14 : 12} strokeWidth={2.5} aria-hidden="true" /> : step.id}
                </span>
                <span className={cn('text-[11px] leading-tight', active ? 'font-semibold text-gray-900' : 'font-medium text-gray-400')}>
                  {step.title}
                </span>
                {variant === 'full' && step.description && (
                  <span className={cn('text-[10px] leading-tight text-gray-400', active && 'text-gray-500')}>
                    {step.description}
                  </span>
                )}
              </div>
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Replace RegisterPage.tsx entirely**

```tsx
// ui/src/components/login/RegisterPage.tsx  (FULL REPLACEMENT)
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
```

- [ ] **Step 5: Run test, verify pass**

Run: `npx vitest run src/components/login/AuthStepper.test.tsx`
Expected: 3 passed.

- [ ] **Step 6: Commit**

```bash
git add ui/src/components/login/AuthStepper.tsx ui/src/components/login/RegisterPage.tsx ui/src/components/login/AuthStepper.test.tsx
git commit -m "feat!: AuthStepper + RegisterPage register-layout shell"
```

---

### Task 12: Deletions, exports, theme cleanup, green build

**Files:**
- Delete: `ui/src/components/login/LoginPageSimple.tsx`, `ui/src/components/login/ParticleBg.tsx`
- Rewrite: `ui/src/components/login/index.ts`
- Modify: `ui/src/index.ts` (login section, currently lines ~245–267)
- Modify: `ui/src/theme/types.ts`, `ui/src/theme/defaults.ts` (remove `loginStyle`)
- Modify: `ui/package.json` (version 2.0.0)

- [ ] **Step 1: Delete old files**

```bash
git rm ui/src/components/login/LoginPageSimple.tsx ui/src/components/login/ParticleBg.tsx
```

- [ ] **Step 2: Rewrite the login barrel**

```ts
// ui/src/components/login/index.ts  (FULL REPLACEMENT)
export { LoginPage } from './LoginPage'
export type { LoginPageProps, LoginSubmitValues } from './LoginPage'
export { ForgotPasswordPage } from './ForgotPasswordPage'
export type { ForgotPasswordPageProps, ForgotPasswordSubmitValues } from './ForgotPasswordPage'
export { ResetPasswordPage } from './ResetPasswordPage'
export type { ResetPasswordPageProps } from './ResetPasswordPage'
export { RegisterPage } from './RegisterPage'
export type { RegisterPageProps } from './RegisterPage'
export { AuthPageShell } from './AuthPageShell'
export type { AuthPageShellProps } from './AuthPageShell'
export { LoginHeroPanel } from './LoginHeroPanel'
export type { HeroPanelProps, HeroSocialLink } from './LoginHeroPanel'
export { AuthPageFooter } from './AuthPageFooter'
export type { AuthFooterProps } from './AuthPageFooter'
export { CaptchaField, validateCaptchaInput } from './CaptchaField'
export type { CaptchaFieldProps } from './CaptchaField'
export { AuthStepper } from './AuthStepper'
export type { AuthStepperProps, AuthStep } from './AuthStepper'
export { GooglePlayBadge, AppStoreBadge } from './StoreBadges'
export { RoleSelectSplash } from './RoleSelectSplash'
export type { RoleSelectSplashProps, RoleOption } from './RoleSelectSplash'
```

- [ ] **Step 3: Update `ui/src/index.ts`**

Find the login exports block (search for `LoginPageSimple`) and replace the whole block with re-exports matching Step 2 exactly (same names, paths prefixed `./components/login/`). Remove the `AmbientColor`, `LoginPageSimpleProps`, `RegisterLink`, `ParticleBg` exports. Also search the whole file for any other reference to the deleted modules (`grep -n "ParticleBg\|LoginPageSimple\|AmbientColor" ui/src`) and remove them. The old `LoginPage`/`ForgotPasswordPage`/`ResetPasswordPage`/`RegisterPage` export lines stay but now resolve to the new implementations; add the new exports (`LoginHeroPanel`, `AuthPageFooter`, `CaptchaField`, `validateCaptchaInput`, `AuthStepper`, `GooglePlayBadge`, `AppStoreBadge`) and the new types.

- [ ] **Step 4: Remove `loginStyle` from the theme**

In `ui/src/theme/types.ts` delete the `loginStyle` field from the theme interface; in `ui/src/theme/defaults.ts` delete its default value. Run `grep -rn "loginStyle" ui/src` — remove every remaining reference (createTheme passthroughs, JSDoc).

- [ ] **Step 5: Bump version**

In `ui/package.json` set `"version": "2.0.0"`.

- [ ] **Step 6: Full verification**

Run (from `ui/`):
```bash
npm run typecheck   # expected: clean (first time since Task 6)
npm test            # expected: all suites pass
npm run build       # expected: tsup + DTS + tailwind CSS build all succeed
```

- [ ] **Step 7: Commit**

```bash
git add -A ui
git commit -m "feat!: ship only nrai-design auth pages; remove LoginPageSimple/ParticleBg; ui 2.0.0"
```

---

### Task 13: SDK docs

**Files:**
- Modify: `ui/README.md` (sections: peer deps table, login components, theming `loginStyle` mentions)
- Modify: root `README.md` (Components → LoginPage/LoginPageSimple sections, CLI flags table, theme docs)

- [ ] **Step 1: Update ui/README.md**

Replace the LoginPage/LoginPageSimple component docs with the new `LoginPage` props table (from Task 7's interface), add sections for `AuthPageShell`, `LoginHeroPanel`, `AuthPageFooter`, `CaptchaField` (include the security-deterrent warning verbatim from the component comment), `AuthStepper`, `RegisterPage`. Remove every `loginStyle` mention.

- [ ] **Step 2: Update root README.md**

Same component-doc replacement, plus:
- Remove the `--login=` row from the CLI flags table; add the new asset flags (Task 18 table).
- Add a "Migrating 1.x → 2.0" section listing: removed exports (`LoginPageSimple`, `ParticleBg`, `AmbientColor`, `RegisterLink`), changed `AuthPageShell` props, changed `LoginPage`/`ForgotPasswordPage` props, removed theme `loginStyle`, removed Reset cosmetic props.

- [ ] **Step 3: Commit**

```bash
git add ui/README.md README.md
git commit -m "docs: auth redesign API docs + 1.x to 2.0 migration notes"
```

---

## Phase B — CLI (`create-portal-app`)

### Task 14: ScaffoldOptions + defaults

**Files:**
- Modify: `create-portal-app/src/templates/types.ts`

- [ ] **Step 1: Edit ScaffoldOptions**

Remove the line `loginStyle: 'animated' | 'simple'`. Add after `brandLogoPath: string`:

```ts
  // Auth-page assets & content (absolute or cwd-relative source paths; undefined → bundled NRAI default)
  heroVideoPath?: string
  heroPosterPath?: string
  bannerPath?: string
  bannerHref?: string
  titleBadgePath?: string
  logoPath?: string
  registerLabel?: string
  /** Empty string hides the visitors pill. */
  visitorsText?: string
```

- [ ] **Step 2: Typecheck (expect errors)**

Run (from `create-portal-app/`): `npm run typecheck`
Expected: errors in `gen-config.ts`, `gen-login.ts`, `cli/index.ts` referencing `loginStyle` — these are fixed in Tasks 16–18. Do not commit yet; this task commits together with Task 16 (same logical change). Proceed.

---

### Task 15: Bundled assets + copy helper

**Files:**
- Create: `create-portal-app/assets/` (binary files copied from the reference app)
- Create: `create-portal-app/src/cli/assets.ts`
- Modify: `create-portal-app/package.json` (`files` array, version)

- [ ] **Step 1: Copy the NRAI asset set** (PowerShell, from repo root `F:\nrai template component`)

```powershell
New-Item -ItemType Directory -Force "nexportal\create-portal-app\assets"
Copy-Item "nrai_template\public\login\hero-loop.mp4"          "nexportal\create-portal-app\assets\hero-loop.mp4"
Copy-Item "nrai_template\public\login\hero-flag.png"          "nexportal\create-portal-app\assets\hero-flag.png"
Copy-Item "nrai_template\public\login\sli-desktop-banner.jpg" "nexportal\create-portal-app\assets\banner.jpg"
Copy-Item "nrai_template\public\brand\logo.svg"               "nexportal\create-portal-app\assets\logo.svg"
Copy-Item "nrai_template\public\brand\75yearslogo.png"        "nexportal\create-portal-app\assets\title-badge.png"
Copy-Item "nrai_template\public\brand\sts-logo.svg"           "nexportal\create-portal-app\assets\powered-by.svg"
```

(Do NOT copy `hero-loop1.mp4` — one video variant only, per spec.)

- [ ] **Step 2: Write the copy helper**

```ts
// create-portal-app/src/cli/assets.ts
import { copyFileSync, existsSync, mkdirSync } from 'fs'
import { dirname, extname, join, resolve } from 'path'
import type { ScaffoldOptions } from '../templates/types'

/** Bundled defaults live at <package-root>/assets; dist/cli/index.js → ../../assets. */
const BUNDLED_DIR = join(__dirname, '..', '..', 'assets')

export interface ResolvedAssets {
  /** public/-relative target paths actually written, for use in generated code. */
  heroVideo: string
  heroPoster: string
  banner: string
  logo: string
  titleBadge: string
  poweredBy: string
}

function copyOne(userPath: string | undefined, bundledName: string, targetRel: string, outDir: string): string {
  const source = userPath && existsSync(resolve(userPath))
    ? resolve(userPath)
    : join(BUNDLED_DIR, bundledName)
  // keep the user's file extension if it differs from the default target
  const finalRel = userPath && existsSync(resolve(userPath))
    ? targetRel.replace(/\.[a-z0-9]+$/i, extname(source))
    : targetRel
  const target = join(outDir, 'public', finalRel)
  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(source, target)
  return '/' + finalRel.replace(/\\/g, '/')
}

/** Copies user-provided or bundled NRAI assets into <outDir>/public. Returns URL paths. */
export function copyAuthAssets(o: ScaffoldOptions, outDir: string): ResolvedAssets {
  return {
    heroVideo:  copyOne(o.heroVideoPath,  'hero-loop.mp4',   'login/hero-loop.mp4', outDir),
    heroPoster: copyOne(o.heroPosterPath, 'hero-flag.png',   'login/hero-flag.png', outDir),
    banner:     copyOne(o.bannerPath,     'banner.jpg',      'login/banner.jpg',    outDir),
    logo:       copyOne(o.logoPath,       'logo.svg',        'brand/logo.svg',      outDir),
    titleBadge: copyOne(o.titleBadgePath, 'title-badge.png', 'brand/title-badge.png', outDir),
    poweredBy:  copyOne(undefined,        'powered-by.svg',  'brand/powered-by.svg',  outDir),
  }
}
```

- [ ] **Step 3: Ship the assets dir**

In `create-portal-app/package.json` change `"files": ["dist"]` → `"files": ["dist", "assets"]` and set `"version": "2.0.0"`.

- [ ] **Step 4: Commit**

```bash
git add create-portal-app/assets create-portal-app/src/cli/assets.ts create-portal-app/package.json
git commit -m "feat: bundle NRAI auth assets and asset-copy helper in CLI"
```

---

### Task 16: gen-config modernization (Tailwind v4, Next config, theme)

**Files:**
- Modify: `create-portal-app/src/templates/gen-config.ts`

- [ ] **Step 1: genPackageJson — swap Tailwind v3 → v4 and pin local ui**

In `genPackageJson` replace the `devDeps` block:

```ts
  const devDeps: Record<string, string> = {
    'typescript': '^5.7.3',
    '@types/node': '^22.10.7',
    '@types/react': '^19.0.7',
    '@types/react-dom': '^19.0.3',
    'tailwindcss': '^4.1.0',
    '@tailwindcss/postcss': '^4.1.0',
  }
```

Also change the ui dependency version: `'@lucifer91299/ui': o.localUiPath ? \`file:${o.localUiPath}\` : '^2.0.0',`

- [ ] **Step 2: Delete `genTailwindConfig`** (v4 is CSS-first; no `tailwind.config.ts` generated). Remove the function and its export.

- [ ] **Step 3: Replace `genGlobalsCSS`**

```ts
export function genGlobalsCSS(): string {
  return `@import "@lucifer91299/ui/tailwind/preset.css";
@import "tailwindcss";

/* Scan the SDK dist bundle so Tailwind generates the utility classes its components use */
@source "../../node_modules/@lucifer91299/ui/dist/index.js";
`
}
```

- [ ] **Step 4: Replace `genNextConfig`**

```ts
export function genNextConfig(o: ScaffoldOptions): string {
  const apiHost = o.apiUrl
    ? (() => { try { return new URL(o.apiUrl).hostname } catch { return 'localhost' } })()
    : 'localhost'

  const origins = Array.from(new Set([
    'http://localhost:3000',
    'http://localhost:3001',
    `http://${apiHost}:3000`,
    `http://${apiHost}:3001`,
  ]))

  const turbopackRoot = o.localUiPath
    ? `
  // Local @lucifer91299/ui link lives outside the project; widen Turbopack's root so it resolves.
  turbopack: {
    root: path.join(__dirname, '..'),
  },`
    : ''

  return `import type { NextConfig } from 'next'
${o.localUiPath ? "import path from 'path'\n" : ''}
const config: NextConfig = {
  transpilePackages: ['@lucifer91299/ui'],${turbopackRoot}
  experimental: {
    staleTimes: {
      dynamic: 30,
      static:  180,
    },
  },
  images: {
    remotePatterns: [],
  },
  allowedDevOrigins: ${JSON.stringify(origins, null, 4).replace(/\n/g, '\n  ')},
}

export default config
`
}
```

- [ ] **Step 5: genThemeConfig — drop loginStyle**

Delete the line `loginStyle:       '${o.loginStyle}',` from the generated theme.

- [ ] **Step 6: Typecheck**

Run: `npm run typecheck`
Expected: remaining errors only in `gen-login.ts` and `cli/index.ts` (`loginStyle`, `genTailwindConfig` import) — fixed next.

- [ ] **Step 7: Commit (includes Task 14's types.ts)**

```bash
git add create-portal-app/src/templates/types.ts create-portal-app/src/templates/gen-config.ts
git commit -m "feat!: scaffold Tailwind v4 + transpilePackages boilerplate; asset options"
```

---

### Task 17: gen-login.ts rewrite

**Files:**
- Rewrite: `create-portal-app/src/templates/gen-login.ts` (full replacement)

The generators receive a `ResolvedAssets` object (URL paths) threaded from `scaffold()` (Task 18). Auth-route fetch logic per `authMode` must be preserved — the OLD file's `genLoginPage` contains per-mode submit bodies (jwt fetch to `/api/auth/login`, multi-role, laravel). Read the old per-mode submit snippets before replacing and re-embed them in the new `onSubmit` (the fetch code itself is unchanged; only the surrounding component call changes).

- [ ] **Step 1: Replace the file** with generators emitting the new API. Skeleton (complete except the three per-mode submit bodies, which are lifted verbatim from the old file):

```ts
// create-portal-app/src/templates/gen-login.ts  (FULL REPLACEMENT)
import type { ScaffoldOptions } from './types'
import type { ResolvedAssets } from '../cli/assets'

/* Shared hero/footer literal used by login + forgot + reset pages. */
function heroLiteral(o: ScaffoldOptions, a: ResolvedAssets): string {
  const visitors = (o.visitorsText ?? 'Visitors 73,36,554').trim()
  return `{
  media: { videoSrc: '${a.heroVideo}', posterSrc: '${a.heroPoster}' },
  brand: { logoSrc: '${a.logo}', title: '${o.projectName.replace(/'/g, "\\'")}', subtitle: '${o.projectDescription.replace(/'/g, "\\'")}' },
${visitors ? `  visitorsText: '${visitors}',\n` : ''}  banner: { imageSrc: '${a.banner}', alt: 'Banner'${o.bannerHref ? `, href: '${o.bannerHref}'` : ''} },
  quote: 'Welcome to ${o.projectName.replace(/'/g, "\\'")} — secure access for members and administrators.',
}`
}

function footerLiteral(o: ScaffoldOptions, a: ResolvedAssets): string {
  return `{
  copyright: \`Copyright © \${new Date().getFullYear()} ${o.projectName.replace(/'/g, "\\'")}. All rights reserved.\`,
  links: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms & Conditions', href: '#' },
    { label: 'Support', href: '#' },
  ],
  poweredBy: { logoSrc: '${a.poweredBy}', text: 'Powered by' },
}`
}

export function genLoginPage(o: ScaffoldOptions, a: ResolvedAssets): string {
  // ⚠ EMBED HERE: the per-authMode onSubmit body copied VERBATIM from the old
  // gen-login.ts genLoginPage (jwt: POST /api/auth/login with { email: identifier, password };
  // multi-role: role probe; laravel: session login). Only the variable name changes:
  // the new submit signature is ({ identifier, password, remember }).
  const submitBody = /* lifted from old file per o.authMode */ ''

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
      registerButton={{ label: '${(o.registerLabel ?? 'New Registration').replace(/'/g, "\\'")}', href: '/register' }}
      appBadges={{ label: 'Get the app', googlePlayHref: '#', appStoreHref: '#' }}
      onSubmit={async ({ identifier, password, remember }) => {
${submitBody}
        router.push('/dashboard')
      }}
    />
  )
}
`
}

export function genForgotPasswordPage(o: ScaffoldOptions, a: ResolvedAssets): string {
  return `'use client'

import { ForgotPasswordPage } from '@lucifer91299/ui'

export default function ForgotPassword() {
  return (
    <ForgotPasswordPage
      hero={${heroLiteral(o, a)}}
      footer={${footerLiteral(o, a)}}
      backToLoginHref="/login"
      onSubmit={async ({ email }) => {
        await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        })
      }}
    />
  )
}
`
}

export function genResetPasswordPage(o: ScaffoldOptions, a: ResolvedAssets): string {
  // Preserve the old token-validation logic (useSearchParams + validate fetch + states),
  // lifted from the old genResetPasswordPage, but render the new <ResetPasswordPage>
  // with hero/footer literals and the SAME state props (isValidating/isValid/isSuccess/...).
  return `'use client'
/* …old validation wiring + new component call; see old file for the token flow… */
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
```

**Execution notes for this task (read before coding):**
1. Open the OLD `gen-login.ts` FIRST and copy each `authMode` submit body (jwt / multi-role / laravel) and the reset-password token-validation wiring into the marked spots. Old-file anchors: `genLoginPage` starts at line 3, `genForgotPasswordPage` line 317, `genResetPasswordPage` line 389, `genRegisterPage` line 493, `STEPS` line 501. Do not invent new fetch logic; the generated fetch calls must hit the same `/api/auth/*` routes `gen-auth.ts` produces.
2. Multi-role: the old genLoginPage also passes `roles` + `onRoleSelect` — port those props onto the new `<LoginPage>` (`roles={[...]}` from `o.roles`, `roleSplash={{ logoSrc: '${a.logo}', projectName: '${o.projectName}' }}`).
3. After replacement run `npm run typecheck`; only `cli/index.ts` errors should remain.

- [ ] **Step 2: Typecheck**

Run: `npm run typecheck`
Expected: errors confined to `cli/index.ts` (signature changes: generators now take `(o, a)`; `loginStyle` gone).

- [ ] **Step 3: Commit**

```bash
git add create-portal-app/src/templates/gen-login.ts
git commit -m "feat!: generate nrai-design auth pages with asset-driven props"
```

---

### Task 18: cli/index.ts — prompts, flags, asset wiring

**Files:**
- Modify: `create-portal-app/src/cli/index.ts`

- [ ] **Step 1: Remove loginStyle**

- Delete `loginStyle: 'animated' as ...` from `DEFAULTS`.
- Delete the entire `loginStyle` select block in `runPrompts` (lines ~187–193) and the `loginStyle` key in both `opts` objects (interactive return + `--yes` branch).
- Delete the `'  --login=      animated | simple',` help line.

- [ ] **Step 2: Add asset/content prompts** in `runPrompts`, after the brand-colours group:

```ts
  // ── Auth page assets (blank → bundled NRAI defaults) ──────────────────────
  p.log.info('Auth page assets — press Enter to use the bundled defaults')
  const assets = await p.group({
    heroVideoPath:  () => p.text({ message: 'Hero video file (mp4)',       placeholder: 'bundled default' }),
    heroPosterPath: () => p.text({ message: 'Hero poster image',           placeholder: 'bundled default' }),
    bannerPath:     () => p.text({ message: 'Hero banner image',           placeholder: 'bundled default' }),
    bannerHref:     () => p.text({ message: 'Banner link URL',             placeholder: 'https://shootingleagueofindia.com', defaultValue: 'https://shootingleagueofindia.com' }),
    logoPath:       () => p.text({ message: 'Logo file',                   placeholder: 'bundled default' }),
    titleBadgePath: () => p.text({ message: 'Login title badge image',     placeholder: 'bundled default' }),
    registerLabel:  () => p.text({ message: 'Register button label',       placeholder: 'New Shooter ID Registration', defaultValue: 'New Shooter ID Registration' }),
    visitorsText:   () => p.text({ message: 'Visitors text (blank = NRAI default, "-" hides it)', placeholder: 'Visitors 73,36,554' }),
  }, { onCancel })
```

In the returned options object add (empty prompt answers become `undefined` so bundled defaults kick in):

```ts
    heroVideoPath:  (assets.heroVideoPath  as string) || undefined,
    heroPosterPath: (assets.heroPosterPath as string) || undefined,
    bannerPath:     (assets.bannerPath     as string) || undefined,
    bannerHref:     (assets.bannerHref     as string) || undefined,
    logoPath:       (assets.logoPath       as string) || undefined,
    titleBadgePath: (assets.titleBadgePath as string) || undefined,
    registerLabel:  (assets.registerLabel  as string) || undefined,
    visitorsText:   (assets.visitorsText as string) === '-' ? '' : ((assets.visitorsText as string) || undefined),
```

- [ ] **Step 3: Add the same options as flags in the `--yes` branch**

```ts
      heroVideoPath:  (flags['hero-video']  as string) || undefined,
      heroPosterPath: (flags['hero-poster'] as string) || undefined,
      bannerPath:     (flags['banner']      as string) || undefined,
      bannerHref:     (flags['banner-href'] as string) || 'https://shootingleagueofindia.com',
      logoPath:       (flags['logo']        as string) || undefined,
      titleBadgePath: (flags['title-badge'] as string) || undefined,
      registerLabel:  (flags['register-label'] as string) || undefined,
      visitorsText:   (flags['visitors'] as string) === '-' ? '' : ((flags['visitors'] as string) || undefined),
```

And help text rows (replacing the removed `--login=` row):

```
      '  --hero-video=     Path to hero video (default: bundled)',
      '  --hero-poster=    Path to hero poster image (default: bundled)',
      '  --banner=         Path to hero banner image (default: bundled)',
      '  --banner-href=    Banner link URL',
      '  --logo=           Path to logo file (default: bundled)',
      '  --title-badge=    Path to login title badge (default: bundled)',
      '  --register-label= Register button label',
      '  --visitors=       Visitors pill text ("-" hides it)',
```

- [ ] **Step 4: Wire assets into `scaffold()`**

At the top of the file: `import { copyAuthAssets } from './assets'`.

Inside `scaffold()`:
- After the `existsSync` guard, add: `const assets = copyAuthAssets(opts, outDir)`.
- Change the four auth-page lines to pass assets:

```ts
  w(f('src/app/login/page.tsx'),           genLoginPage(opts, assets))
  w(f('src/app/forgot-password/page.tsx'), genForgotPasswordPage(opts, assets))
  w(f('src/app/reset-password/page.tsx'),  genResetPasswordPage(opts, assets))
  w(f('src/app/register/page.tsx'),        genRegisterPage(opts, assets))
```

- Delete the `genTailwindConfig` import + the `w(f('tailwind.config.ts'), ...)` line.
- Change the postcss line: `w(f('postcss.config.mjs'), \`export default { plugins: { '@tailwindcss/postcss': {} } }\n\`)`.
- In the "Brand assets" section at the bottom: the generated initial-letter `logo.svg` write must be SKIPPED (the asset copier already wrote `public/brand/logo.svg`); keep the `powered-by-logo.svg` write only if the theme still references it — `genThemeConfig` uses `/brand/powered-by-logo.svg`; change that reference to `'${a-resolved}'`… simpler: update `genThemeConfig` (gen-config.ts) to use `/brand/powered-by.svg` and delete BOTH inline-SVG writes from `scaffold()`.
- Update the `showSuccess` outro string: remove nothing (it never showed loginStyle), keep as is.

- [ ] **Step 5: Build + typecheck**

Run (from `create-portal-app/`):
```bash
npm run typecheck   # expected: clean
npm run build       # expected: tsup OK
```

- [ ] **Step 6: Scaffold smoke test (throwaway)**

```powershell
Set-Location "F:\nrai template component"
node ".\nexportal\create-portal-app\dist\cli\index.js" smoke-portal --yes --local-ui=../nexportal/ui
```
Expected: success outro; verify `smoke-portal/public/login/hero-loop.mp4` exists, `smoke-portal/src/app/login/page.tsx` references `/login/hero-loop.mp4`, no `tailwind.config.ts`, `postcss.config.mjs` contains `@tailwindcss/postcss`. Then delete: `Remove-Item -Recurse -Force smoke-portal`.

- [ ] **Step 7: Commit**

```bash
git add create-portal-app/src/cli/index.ts
git commit -m "feat!: asset/content prompts and flags; drop --login; wire asset copying"
```

---

## Phase C — Verification

### Task 19: End-to-end acceptance in a fresh my-portal

- [ ] **Step 1: Rebuild the SDK** (so `file:` consumers see final dist)

```powershell
Set-Location "F:\nrai template component\nexportal\ui"; npm run build
```

- [ ] **Step 2: Regenerate my-portal**

```powershell
Set-Location "F:\nrai template component"
Remove-Item -Recurse -Force my-portal
node ".\nexportal\create-portal-app\dist\cli\index.js" my-portal --yes --local-ui=../nexportal/ui
Set-Location my-portal
npm install --no-audit --no-fund
npm run typecheck
```
Expected: install clean, typecheck clean, **zero hand-patching**.

- [ ] **Step 3: Boot and probe**

```powershell
npm run dev   # background
```
Then verify:
- `GET http://localhost:3000/login` → 200, page contains the hero video element and Sign in card.
- `POST /api/auth/login` with `admin@demo.com` / `password123` → 200 + cookie; `GET /dashboard` with the cookie → 200.
- `GET /forgot-password`, `/register`, `/reset-password` → 200.

- [ ] **Step 4: Visual comparison vs nrai_template**

Run the reference: `Set-Location "F:\nrai template component\nrai_template"; npm run dev` (Vite, different port). Compare side by side (login, forgot incl. success state, register, reset). Check: split hero clip-path angle, card shadow/radius, field focus ring (primary), SHOW/HIDE, footer layout, tricolor bar on register. Fix discrepancies in the SDK, rebuild, re-check.

- [ ] **Step 5: Final SDK/CLI gates**

```powershell
Set-Location "F:\nrai template component\nexportal"
npm --prefix ui run typecheck; npm --prefix ui test; npm --prefix ui run build
npm --prefix create-portal-app run typecheck; npm --prefix create-portal-app run build
```
Expected: all green. **Do not publish to npm.**

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "chore: auth redesign 2.0.0 verified end-to-end against nrai_template"
```

- [ ] **Step 7: Report to user**

Summarize: what shipped, the 4 spec deviations (top of this plan), demo app left broken as agreed, my-portal regenerated and verified, no npm publish.
