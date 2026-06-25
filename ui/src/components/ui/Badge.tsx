'use client'

import React, { type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type BadgeVariant =
  | 'active'
  | 'pending'
  | 'inactive'
  | 'rejected'
  | 'primary'
  | 'expired'
  | 'dead'
  | 'navy'
  | 'saffron'
  | 'green'

interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
  style?: React.CSSProperties
}

const variantClass: Record<BadgeVariant, string> = {
  // pre-existing (CSS utility classes from theme)
  active:   'badge-active',
  pending:  'badge-pending',
  inactive: 'badge-inactive',
  rejected: 'badge-rejected',
  primary:  'badge-primary',
  // new variants — built on the nrai `badge` base (dark-aware token tints)
  expired:  'badge bg-surface-secondary text-label-secondary',
  dead:     'badge bg-[color:var(--color-label-primary)] text-[color:var(--color-surface-primary)]',
  navy:     'badge bg-primary-soft text-primary',
  saffron:  'badge bg-accent-soft text-accent',
  green:    'badge bg-success-soft text-success',
}

export function Badge({ variant = 'primary', children, className, style }: BadgeProps) {
  return (
    <span className={cn(variantClass[variant], className)} style={style}>
      {children}
    </span>
  )
}
