'use client'

import React, { type ReactNode } from 'react'
import { cn } from '../../lib/cn'

type AlertVariant = 'error' | 'warning' | 'info' | 'success'

interface AlertBannerProps {
  variant?: AlertVariant
  children: ReactNode
  className?: string
  style?: React.CSSProperties
}

const variantStyles: Record<AlertVariant, string> = {
  error:   'bg-red-500/10 border-red-500/25 text-red-600',
  warning: 'bg-amber-500/12 border-amber-500/30 text-amber-600',
  info:    'bg-primary/8 border-primary/25 text-primary',
  success: 'bg-success/10 border-success/30 text-success',
}

export function AlertBanner({ variant = 'info', children, className, style }: AlertBannerProps) {
  return (
    <div
      role="alert"
      className={cn('rounded-[6px] border px-4 py-3 text-[13px] tracking-[-0.022em]', variantStyles[variant], className)}
      style={style}
    >
      {children}
    </div>
  )
}
