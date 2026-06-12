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
