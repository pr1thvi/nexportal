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
