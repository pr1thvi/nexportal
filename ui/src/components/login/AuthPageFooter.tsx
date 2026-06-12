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
