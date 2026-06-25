'use client'

import React from 'react'
import { cn } from '../../lib/cn'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  labelRight?: React.ReactNode
  error?: string
  helperText?: string
  required?: boolean
}

export function Textarea({
  label,
  labelRight,
  error,
  helperText,
  required,
  className,
  id,
  ...props
}: TextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1.5">
      {(label || labelRight) && (
        <div className="flex items-center justify-between">
          {label && (
            <label htmlFor={inputId} className={cn('text-[11px] font-semibold', error ? 'text-red-500' : 'text-label-secondary')}>
              {label}
              {required && <span className="ml-0.5 text-red-500">*</span>}
            </label>
          )}
          {labelRight && <span className="text-[11px] text-label-tertiary">{labelRight}</span>}
        </div>
      )}
      <textarea
        id={inputId}
        rows={4}
        className={cn(
          'input-base resize-y min-h-[72px] leading-relaxed',
          error && 'input-base-error',
          props.disabled && 'cursor-not-allowed opacity-60',
          className,
        )}
        {...props}
      />
      {(error || helperText) && (
        <p className={cn('text-[11px]', error ? 'text-red-500' : 'text-label-tertiary')}>
          {error ?? helperText}
        </p>
      )}
    </div>
  )
}
