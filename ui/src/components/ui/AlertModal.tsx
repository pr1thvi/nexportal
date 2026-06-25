'use client'

import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, AlertCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react'

export type AlertModalVariant = 'error' | 'warning' | 'info' | 'success'

export interface AlertModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  /** String (newline-separated) or array of lines */
  message: string | string[]
  variant?: AlertModalVariant
  /** Label for the dismiss button (default: "Okay") */
  okText?: string
}

const VARIANT_CONFIG: Record<AlertModalVariant, { Icon: React.ElementType; color: string }> = {
  error:   { Icon: AlertCircle,   color: 'var(--danger, #ef4444)' },
  warning: { Icon: AlertTriangle, color: 'var(--warning, #f59e0b)' },
  info:    { Icon: Info,          color: 'var(--primary, #000080)' },
  success: { Icon: CheckCircle,   color: 'var(--success, #138808)' },
}

export function AlertModal({
  isOpen,
  onClose,
  title,
  message,
  variant = 'info',
  okText = 'Okay',
}: AlertModalProps) {
  const btnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const id = setTimeout(() => btnRef.current?.focus(), 50)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      clearTimeout(id)
    }
  }, [isOpen, onClose])

  if (!isOpen || typeof document === 'undefined') return null

  const lines = Array.isArray(message) ? message.map(String) : String(message ?? '').split('\n')
  const { Icon, color } = VARIANT_CONFIG[variant]

  return createPortal(
    <div className="modal-overlay" role="presentation" onMouseDown={onClose} style={{ zIndex: 9999 }}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="alert-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
        style={{ maxWidth: '400px' }}
      >
        <header className="modal-head">
          <div className="flex items-center gap-2 min-w-0">
            <Icon className="w-[18px] h-[18px] shrink-0" style={{ color }} />
            <h2 id="alert-modal-title" className="modal-title truncate">{title}</h2>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <X className="w-[18px] h-[18px]" />
          </button>
        </header>

        <div className="modal-body">
          {lines.map((line, idx) => (
            <p key={idx} className="modal-message">{line}</p>
          ))}
        </div>

        <footer className="modal-foot">
          <button ref={btnRef} type="button" className="btn-primary btn-sm" onClick={onClose}>
            {okText}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
