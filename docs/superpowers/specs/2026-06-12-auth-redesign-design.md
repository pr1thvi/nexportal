# Auth Pages Redesign — nrai_template Design Becomes the SDK Default

**Date:** 2026-06-12
**Repos touched:** `nexportal/ui` (`@lucifer91299/ui`), `nexportal/create-portal-app`
**Reference design:** `nrai_template/` (Vite app, `src/pages/LoginPage.jsx`, `src/components/auth/*`, CSS in `src/index.css`)
**Release type:** Major (ui `1.2.8 → 2.0.0`, CLI `1.1.38 → 2.0.0`). **Local only — no npm publish.**

---

## 1. Goal

Replace the SDK's entire auth-page family (login, forgot-password, register, reset-password) with the nrai_template visual design, rebuilt as slot-based, theme-token-driven components, and modernize the `create-portal-app` boilerplate so a fresh scaffold reproduces the nrai_template look out of the box.

The SDK stays domain-agnostic: layout/structure is fixed SDK code; client-specific content (hero video, banners, badges, labels) arrives via typed props that the CLI wizard writes into generated code.

### Non-goals

- No npm publish in this effort (local `file:`/link verification only).
- No port of the legacy full-video background layout (`layout="video"` in nrai_template).
- No schema-driven form engine for registration — consumer apps supply form content.
- `nexportal/demo` is **knowingly left broken** (imports deleted exports); repaired in a later phase.
- No real (server-verified) captcha — the visual captcha is a UX deterrent, documented as such.

---

## 2. Reference design inventory (what we are copying)

From `nrai_template`:

| Element | Source | Notes |
|---|---|---|
| Split auth shell | `components/auth/AuthPageShell.jsx` | `split` (hero + content) and `register` (static flag bg + tricolor) layouts; `video` layout dropped |
| Hero panel | `components/auth/LoginHeroPanel.jsx` | Looping video w/ poster, brand block (logo, title, subtitle), visitors text, SLI banner + 4 social links, quote |
| Login card | `pages/LoginPage.jsx` | Title + 75-years badge image, email/password with inline icons, SHOW/HIDE toggle, remember-me, forgot link, secondary register button, app-store badges section |
| Forgot password | `components/auth/ForgotPasswordPanel.jsx` | Email + captcha + optional checkbox ("Admin"), success state with check icon |
| Registration | `pages/RegisterPage.jsx`, `ShooterRegistrationForm.jsx` | Register layout shell; the shooter form itself is **not** ported into the SDK |
| Captcha | `components/auth/CaptchaField.jsx` | Canvas-drawn 5-digit code, refresh on click, client-side `validateCaptchaInput` |
| Footer | `components/auth/AuthPageFooter.jsx` | Copyright line, pipe-separated link row, powered-by badge |
| Stepper | `components/auth/Stepper.jsx` | Multi-step indicator used by registration |
| Visual spec | `src/index.css` (`login-*`, `auth-*` classes, ~3,600 lines total file) | Ported to Tailwind v4 + tokens, **not** copied as CSS |

There is **no** reset-password design in nrai_template; the SDK's `ResetPasswordPage` is restyled by extrapolation from the login/forgot cards.

---

## 3. SDK changes (`nexportal/ui`)

### 3.1 Deletions (breaking)

Removed from source and from `index.ts` / `components/login/index.ts` exports:

- `LoginPageSimple` (+ `LoginPageSimpleProps`, `RegisterLink`)
- `ParticleBg`
- The particle/orb `AuthPageShell` implementation (+ `AmbientColor` type) — the export **name** survives with new props (3.2)
- The animated particle/orb internals of the current `LoginPage` (component name survives with new design and props)

`RoleSelectSplash` and all auth hooks (`useJwtAuth`, `useMultiRoleAuth`, `useLaravelSessionAuth`) survive.

### 3.2 `AuthPageShell` (new implementation, same export name)

```ts
export interface AuthPageShellProps {
  layout?: 'split' | 'register'        // default 'split'
  hero?: HeroPanelProps                 // split layout only; omitted → content stage centers full-width
  footer?: AuthFooterProps | false      // false hides the footer entirely
  children: ReactNode                   // the content stage (card/form)
  className?: string
  style?: React.CSSProperties
}
```

- `split`: hero panel left, content stage right, footer below — responsive collapse to stacked layout on mobile (hero hidden or reduced per reference CSS behavior).
- `register`: full-page static background (flag image + gradient + pattern), tricolor top bar, centered `main`, footer.
- Every section renders only when its prop is provided; omissions hide gracefully — no placeholder gaps.

### 3.3 `HeroPanel` (exported as `LoginHeroPanel`)

```ts
export interface HeroPanelProps {
  media?: { videoSrc?: string; posterSrc: string }   // video optional; poster-only fallback
  brand?: { logoSrc: string; title: string; subtitle?: string }
  visitorsText?: string                               // e.g. "Visitors 73,36,554"
  banner?: { imageSrc: string; alt: string; href?: string }
  socialLinks?: Array<{ kind: 'whatsapp' | 'instagram' | 'facebook' | 'x' | 'custom'
                        href: string; label: string; icon?: ReactNode }>
  quote?: string
}
```

Built-in SVG icons for the four known social kinds; `custom` takes an `icon` node.

### 3.4 `LoginPage` (new design, same export name)

```ts
export interface LoginPageProps {
  // shell passthrough
  hero?: HeroPanelProps
  footer?: AuthFooterProps | false

  // card
  title?: string                        // default 'Sign in'
  titleBadgeSrc?: string                // e.g. 75-years logo, optional
  identifierLabel?: string              // default 'Email'
  identifierType?: 'email' | 'text'     // default 'email'
  onSubmit: (v: { identifier: string; password: string; remember: boolean }) =>
    Promise<void | { role?: string }>   // throw to show error; { role: 'both' } triggers RoleSelectSplash
  isLoading?: boolean
  error?: string | null
  showRemember?: boolean                // default true
  forgotPasswordHref?: string           // link hidden if omitted
  registerButton?: { label: string; href: string }        // secondary action, hidden if omitted
  appBadges?: { label?: string;                            // e.g. 'NRAI Athletes List'
                googlePlayHref?: string; appStoreHref?: string }  // section hidden if omitted

  // multi-role
  roles?: RoleOption[]
  onRoleSelect?: (role: string) => void
}
```

- Field rows reproduce the reference: inline SVG icon, filled input, SHOW/HIDE text toggle on password.
- Submit errors render below the form (same pattern as today: thrown error or `error` prop).
- Multi-role: when `onSubmit` resolves `{ role: 'both' }` and `roles` is provided, the restyled `RoleSelectSplash` is shown (preserves the `useMultiRoleAuth` flow previously owned by `LoginPageSimple`).

### 3.5 `ForgotPasswordPage`

Split shell + card with: title, helper text, email field (client-side format validation with the reference error strings), `CaptchaField`, optional checkbox (`extraCheckbox?: { label: string }`, returns its state in submit payload — generalizes the reference's "Admin" checkbox; hidden by default), back-to-login + submit action row, and the success state (check icon, confirmation copy echoing the email, back-to-login button).

```ts
onSubmit: (v: { email: string; extraChecked?: boolean }) => Promise<void>
```

Captcha validates client-side before `onSubmit` is called.

### 3.6 `RegisterPage`

Becomes a thin page: `AuthPageShell layout="register"` + consumer-supplied content.

```ts
export interface RegisterPageProps {
  footer?: AuthFooterProps | false
  children: ReactNode      // the consumer's registration form
}
```

The SDK ships the building blocks styled to the reference: `Stepper` (existing component restyled to match `nrai_template` `components/auth/Stepper.jsx`), `CaptchaField`, and the existing form primitives. The shooter-specific multi-step form lives in the **CLI boilerplate** as generated example code, not in the SDK.

### 3.7 `ResetPasswordPage`

Restyled by extrapolation: split shell + card matching the forgot-password card (new password + confirm fields with SHOW/HIDE, validation messages, success state). The existing prop contract (token validation callbacks, submit handler) is preserved unchanged — only the visuals move to the new design language.

### 3.8 `RoleSelectSplash`

Survives as a standalone export, restyled to the new design language (card/button/typography tokens consistent with the new login card). Same `RoleOption` API.

### 3.9 `CaptchaField` (new SDK export)

Faithful port of the reference: canvas-drawn 5-digit numeric code with noise lines, click-to-refresh, numeric-only input, `validateCaptchaInput(input, expected)` helper. JSDoc + README state plainly: **client-side deterrent only, not security** — real verification belongs in the consumer's `onSubmit`.

### 3.10 `AuthPageFooter` (new SDK export)

```ts
export interface AuthFooterProps {
  copyright?: string                                   // rendered verbatim; line hidden if omitted
  links?: Array<{ label: string; href: string }>       // pipe-separated row
  poweredBy?: { logoSrc: string; text?: string; href?: string }
}
```

### 3.11 Styling

- All visuals from `nrai_template/src/index.css` (`login-*`, `auth-*`) are **ported to Tailwind v4 utility classes** using the SDK's theme tokens (`--primary`, `--accent`, surfaces, labels, radius scale) so `ThemeProvider` re-coloring works across umbrella projects.
- Where the reference uses one-off values with no token equivalent (e.g. hero overlay gradients, captcha canvas palette), use arbitrary values inline — do not grow the token set for single uses.
- Anything genuinely unexpressible as utilities (e.g. keyframes) goes into `src/styles/components.css` per the existing build pipeline.
- Default color fidelity: the SDK default theme (navy `#000080` / saffron `#FF9933` / green `#138808`) must render the pages visually equivalent to nrai_template.

### 3.12 Tests & docs

- Vitest render tests for each new/changed component: renders, sections hide when props omitted, password toggle, captcha validate helper, multi-role splash trigger, forgot-password success state.
- `ui/README.md` and root `README.md` rewritten for the new API (component tables, props, removed-exports migration notes for 2.0.0).

---

## 4. CLI changes (`create-portal-app`)

### 4.1 Option surface

- **Remove** `--login=animated|simple` (one design now). Unknown-flag handling stays as-is; the flag is gone from help text.
- **Keep** `--auth`, `--sidebar`, `--primary/--accent/--success`, `--api-url`, `--pm`, `--local-ui`, `--yes`.
- **Add asset/content prompts** (and matching flags for non-interactive use):

| Prompt | Flag | Default (`--yes`) |
|---|---|---|
| Hero video file path | `--hero-video=` | bundled NRAI `hero-loop.mp4` |
| Hero poster image | `--hero-poster=` | bundled NRAI `hero-flag.png` |
| Hero banner image | `--banner=` | bundled NRAI SLI banner |
| Banner link URL | `--banner-href=` | SLI site URL |
| Logo file | `--logo=` | bundled NRAI `logo.svg` |
| Title badge image | `--title-badge=` | bundled 75-years logo |
| Register button label | `--register-label=` | `New Shooter ID Registration` |
| Visitors text (blank = hide) | `--visitors=` | NRAI visitors line |

User-supplied paths are copied into the generated project's `public/`; blank/skipped answers fall back to the bundled NRAI asset.

### 4.2 Bundled assets

The CLI package gains an `assets/` directory (shipped in `files`) containing the NRAI set from `nrai_template/public`: one video variant (`hero-loop.mp4`, 2.5 MB — `hero-loop1.mp4` is not bundled), `hero-flag.png`, SLI banner, `logo.svg`, `75yearslogo.png`, `sts-logo.svg`. Accepted tarball growth ≈ 4–5 MB. `scaffold()` copies binary assets (a new capability — current generators only write strings).

### 4.3 Generated code

- `gen-login.ts` regenerated for the new `LoginPage` props, wiring wizard answers (assets in `/public/...`, labels, hrefs) directly into the page code. Content config lives in **component props in generated code** (plus existing `theme.config.ts` for colors/identity) — no new config file, no theme-context magic.
- `genForgotPasswordPage` / `genResetPasswordPage` regenerated for the new components.
- `genRegisterPage` generates a **shooter-style example multi-step form** (stepper + captcha + SDK form primitives) inside `RegisterPage` — demonstrating the pattern consumers replace with their own fields.
- Demo auth routes (`gen-auth.ts`) unchanged in behavior.

### 4.4 Boilerplate modernization (fixes the v3/v4 breakage found 2026-06-12 in `my-portal`)

- `genPackageJson`: drop `tailwindcss@3`/`autoprefixer`; add `tailwindcss@^4` + `@tailwindcss/postcss`.
- `genGlobalsCSS`: `@import "@lucifer91299/ui/tailwind/preset.css"; @import "tailwindcss";` + `@source` for the SDK dist bundle.
- PostCSS config: `{ plugins: { '@tailwindcss/postcss': {} } }`; **no** `tailwind.config.ts` generated (CSS-first v4).
- `genNextConfig`: include `transpilePackages: ['@lucifer91299/ui']`; when `--local-ui` is used, also emit `turbopack.root` pointing at the common parent so Turbopack resolves the linked package; dedupe `allowedDevOrigins`.
- Generated `proxy.ts` (Next 16 middleware) kept as-is.

---

## 5. Verification (acceptance)

1. `ui`: `npm run build`, `npm run typecheck`, `npm test` all pass.
2. CLI: `npm run build`, `npm run typecheck` pass.
3. **Delete and regenerate `F:\nrai template component\my-portal`** with the new CLI: `node create-portal-app/dist/cli/index.js my-portal --yes --local-ui=../nexportal/ui`.
4. `npm install && npm run dev` in the fresh scaffold succeeds with **no hand-patching**.
5. Visual comparison against nrai_template (run side by side): login, forgot-password (incl. success state), register example, reset-password. Hero video plays; demo JWT auth flow (`admin@demo.com` / `password123`) still logs in to the dashboard.
6. Bump versions to 2.0.0 in both packages. **Do not publish.**

---

## 6. Known fallout (accepted)

- `nexportal/demo` stops compiling (imports `LoginPageSimple`, `ParticleBg`, old shell props). Left broken by decision; later phase.
- Any consumer pinned to `file:`/link against the ui workspace breaks until migrated; README carries a 1.x → 2.0 migration table.
- CLI tarball grows ~4–5 MB from bundled NRAI assets.
