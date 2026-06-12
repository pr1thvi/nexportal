'use client'

import React, { type ReactNode } from 'react'
import { cn } from '../../lib/cn'

/* Visual spec source: nrai_template/src/index.css .login-field-* / .login-submit-btn /
   .login-register-btn. nrai --accent (navy) maps to SDK --primary tokens. */

export function RequiredMark() {
  return <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>
}

export function FieldGroup({
  label, htmlFor, required, error, children, className,
}: {
  label?: string
  htmlFor?: string
  required?: boolean
  error?: string | null
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-xs font-semibold tracking-[0.01em] text-gray-900">
          {label}
          {required && <RequiredMark />}
        </label>
      )}
      {children}
      {error && (
        <span className="mt-0.5 block text-xs font-semibold leading-[1.35] text-red-600">{error}</span>
      )}
    </div>
  )
}

/** Bordered field row: icon slot + input + trailing slot. */
export function FieldShell({
  icon, error, children, className,
}: {
  icon?: ReactNode
  error?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative flex items-center rounded-[10px] border bg-gray-50/80',
        'shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow,background] duration-150',
        'focus-within:border-primary focus-within:bg-white',
        'focus-within:shadow-[0_0_0_3px_var(--primary-soft,rgba(0,0,128,0.12)),0_2px_8px_rgba(0,0,0,0.06)]',
        error ? 'border-red-600' : 'border-gray-200',
        className,
      )}
    >
      {icon && <span className="flex shrink-0 items-center px-3 text-gray-400">{icon}</span>}
      {children}
    </div>
  )
}

/** className for the bare <input> inside FieldShell */
export const fieldInputClass =
  'min-w-0 flex-1 border-none bg-transparent py-[11px] pr-2.5 text-[13px] text-gray-900 outline-none placeholder:text-gray-400'

export function ShowHideButton({
  shown, onToggle,
}: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onToggle}
      className="shrink-0 cursor-pointer border-none bg-transparent px-3 text-[10px] font-bold tracking-[0.06em] text-primary hover:text-primary-hover"
    >
      {shown ? 'HIDE' : 'SHOW'}
    </button>
  )
}

export function AuthSubmitButton({
  children, loading, full, className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; full?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading || rest.disabled}
      className={cn(
        'min-w-0 flex-1 cursor-pointer whitespace-nowrap rounded-[10px] bg-primary px-3 py-3',
        'text-[13px] font-semibold tracking-[0.01em] text-white',
        'shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition duration-150',
        'hover:bg-primary-hover hover:shadow-[0_4px_14px_rgba(0,0,0,0.25)]',
        'active:scale-[0.99] disabled:cursor-default disabled:opacity-60',
        full && 'mt-1 w-full flex-none',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

const secondaryClass = cn(
  'flex min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[10px]',
  'border-[1.5px] border-gray-900 bg-white px-2.5 py-[11px] text-center text-xs font-semibold',
  'leading-[1.25] tracking-[0.01em] text-gray-900 no-underline transition duration-150',
  'hover:border-primary hover:bg-primary hover:text-white',
  'hover:shadow-[0_2px_8px_var(--primary-soft,rgba(0,0,128,0.12))] active:scale-[0.99]',
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2',
)

/** Outline secondary action (e.g. "New Shooter ID Registration"). Renders <a> with href, else <button>. */
export function AuthSecondaryAction({
  href, onClick, children, className,
}: { href?: string; onClick?: () => void; children: ReactNode; className?: string }) {
  if (href) {
    return <a href={href} className={cn(secondaryClass, className)}>{children}</a>
  }
  return (
    <button type="button" onClick={onClick} className={cn(secondaryClass, className)}>
      {children}
    </button>
  )
}
