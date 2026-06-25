'use client'

import React from 'react'
import { cn } from '../../lib/cn'

export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  label?: string
  description?: string
  error?: string
  size?: 'sm' | 'md'
  className?: string
  style?: React.CSSProperties
  id?: string
}

export function Switch({
  checked,
  defaultChecked,
  onChange,
  disabled,
  label,
  description,
  error,
  size = 'md',
  className,
  style,
  id,
}: SwitchProps) {
  const [internal, setInternal] = React.useState(defaultChecked ?? false)
  const isControlled = checked !== undefined
  const isOn = isControlled ? checked : internal
  const switchId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  function toggle() {
    if (disabled) return
    const next = !isOn
    if (!isControlled) setInternal(next)
    onChange?.(next)
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}
        style={style}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="switch"
          id={switchId}
          aria-checked={isOn}
          disabled={disabled}
          onClick={toggle}
          className={cn(
            'relative flex-shrink-0 rounded-full border transition-all duration-150 focus:outline-none focus:ring-[3px] focus:ring-offset-1',
            size === 'sm' ? 'h-4 w-7' : 'h-5 w-9',
            error
              ? 'focus:ring-red-300'
              : isOn
              ? 'focus:ring-[color:var(--primary,#000080)]/20'
              : 'focus:ring-gray-300',
            disabled && 'cursor-not-allowed opacity-50',
          )}
          style={{
            background: error
              ? (isOn ? '#ef4444' : '#FCA5A5')
              : (isOn
                  ? 'var(--primary, #000080)'
                  : 'color-mix(in srgb, var(--primary, #000080) 8%, var(--surface-card, #fff))'),
            borderColor: error
              ? (isOn ? '#ef4444' : '#FCA5A5')
              : (isOn
                  ? 'var(--primary, #000080)'
                  : 'color-mix(in srgb, var(--primary, #000080) 22%, transparent)'),
          }}
        >
          <span
            className={cn(
              'absolute top-1/2 -translate-y-1/2 block rounded-full bg-white shadow-sm transition-transform duration-150',
              size === 'sm' ? 'h-3 w-3' : 'h-4 w-4',
              isOn
                ? size === 'sm' ? 'translate-x-[13px]' : 'translate-x-[17px]'
                : 'translate-x-px',
            )}
          />
        </button>
        {(label || description) && (
          <label htmlFor={switchId} className={cn('flex flex-col', !disabled && 'cursor-pointer')}>
            {label && (
              <span className={cn('text-[13px] font-medium leading-tight', error ? 'text-red-500' : 'text-label-primary')}>
                {label}
              </span>
            )}
            {description && (
              <span className="text-[11px] text-label-tertiary mt-0.5">{description}</span>
            )}
          </label>
        )}
      </div>
      {error && <p className="text-[11px] text-red-500 ml-0">{error}</p>}
    </div>
  )
}
