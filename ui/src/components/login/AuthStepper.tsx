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
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, oklch(68% 0.16 55), oklch(52% 0.14 145))' }}
            />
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
                  className={cn('mt-[15px] h-[2px] min-w-4 flex-1 rounded-full transition-colors', !done && 'bg-gray-200')}
                  style={done ? { backgroundColor: 'oklch(52% 0.14 145)' } : undefined}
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
                    'flex items-center justify-center rounded-full border text-[11px] font-bold transition-all',
                    variant === 'full' ? 'h-8 w-8' : 'h-7 w-7',
                    done && 'border-transparent text-white',
                    active && 'border-transparent text-white ring-4',
                    !done && !active && 'border-gray-200 bg-white text-gray-400',
                  )}
                  style={{
                    ...(active ? { backgroundColor: 'oklch(68% 0.16 55)', '--tw-ring-color': 'oklch(68% 0.16 55 / 0.25)' } as React.CSSProperties : {}),
                    ...(done ? { backgroundColor: 'oklch(52% 0.14 145)' } : {}),
                  }}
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
