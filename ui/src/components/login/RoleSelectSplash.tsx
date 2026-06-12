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
