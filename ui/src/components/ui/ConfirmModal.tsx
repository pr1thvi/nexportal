'use client'

import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import { cn } from '../../lib/cn'
import { LoadingSpinner } from './LoadingSpinner'

export type ConfirmModalVariant = 'danger' | 'warning' | 'info' | 'success'

export interface ConfirmModalTableData {
  headers: string[]
  rows: (string | number)[][]
}

export interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  /** String (newline-separated) or array of lines. Lines starting with "•" are indented. */
  message: string | string[]
  /** Optional summary table rendered below the message */
  tableData?: ConfirmModalTableData
  confirmText?: string
  cancelText?: string
  variant?: ConfirmModalVariant
  isLoading?: boolean
}

const VARIANT_CONFIG: Record<ConfirmModalVariant, {
  Icon: React.ElementType
  color: string
  /** confirm button: btn class + optional inline background */
  confirmClass: string
  confirmBg?: string
}> = {
  danger:  { Icon: AlertTriangle, color: 'var(--danger, #ef4444)',  confirmClass: 'btn-danger btn-sm' },
  warning: { Icon: AlertTriangle, color: 'var(--warning, #f59e0b)', confirmClass: 'btn btn-sm text-white', confirmBg: 'var(--warning, #f59e0b)' },
  info:    { Icon: Info,          color: 'var(--primary, #000080)', confirmClass: 'btn-primary btn-sm' },
  success: { Icon: CheckCircle,   color: 'var(--success, #138808)', confirmClass: 'btn btn-sm text-white', confirmBg: 'var(--success, #138808)' },
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  tableData,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'warning',
  isLoading = false,
}: ConfirmModalProps) {
  const confirmBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    // Focus confirm unless it's a destructive action
    const id = variant !== 'danger' ? setTimeout(() => confirmBtnRef.current?.focus(), 50) : undefined
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      if (id) clearTimeout(id)
    }
  }, [isOpen, onClose, variant])

  if (!isOpen || typeof document === 'undefined') return null

  const lines = Array.isArray(message) ? message : String(message ?? '').split('\n')
  const { Icon, color, confirmClass, confirmBg } = VARIANT_CONFIG[variant]

  return createPortal(
    <div className="modal-overlay" role="presentation" onMouseDown={() => !isLoading && onClose()} style={{ zIndex: 9999 }}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
        style={{ maxWidth: tableData ? '480px' : '400px' }}
      >
        <header className="modal-head">
          <div className="flex items-center gap-2 min-w-0">
            <Icon className="w-[18px] h-[18px] shrink-0" style={{ color }} />
            <h2 id="confirm-modal-title" className="modal-title truncate">{title}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close" disabled={isLoading}>
            <X className="w-[18px] h-[18px]" />
          </button>
        </header>

        <div className="modal-body">
          {lines.map((line, idx) => {
            const isBullet = line.trim().startsWith('•')
            return (
              <p
                key={idx}
                className={cn('modal-message', isBullet && 'pl-4 -indent-4 !text-label-tertiary font-medium')}
              >
                {line}
              </p>
            )
          })}

          {tableData && (
            <div className="mt-4 overflow-hidden rounded-[6px] border border-separator-opaque">
              <table className="data-table">
                <thead>
                  <tr>
                    {tableData.headers.map((h, i) => (
                      <th key={i}>
                        <div className={cn('dt-th', i > 0 && 'justify-end')}>{h}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableData.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j} className={cn(j > 0 && 'text-right tabular-nums', j === 0 && 'max-w-[180px] truncate')}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <footer className="modal-foot">
          <button type="button" className="btn-outline btn-sm" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(confirmClass, 'inline-flex items-center gap-1.5')}
            style={confirmBg ? { background: confirmBg } : undefined}
          >
            {isLoading && <LoadingSpinner size="sm" variant="white" />}
            {isLoading ? 'Processing…' : confirmText}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
