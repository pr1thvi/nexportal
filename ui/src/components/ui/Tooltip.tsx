'use client'

import React, { useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipProps {
  content: React.ReactNode
  placement?: TooltipPlacement
  delay?: number
  disabled?: boolean
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

interface Position { top: number; left: number }

export function Tooltip({
  content,
  placement = 'top',
  delay = 200,
  disabled,
  children,
  className,
  style,
}: TooltipProps) {
  const [pos, setPos] = useState<Position | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const triggerRef = useRef<HTMLSpanElement>(null)

  const show = useCallback(() => {
    if (disabled) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const el = triggerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const GAP = 8
      let top = 0, left = 0
      if (placement === 'top')    { top = rect.top - GAP;              left = rect.left + rect.width / 2  }
      if (placement === 'bottom') { top = rect.bottom + GAP;           left = rect.left + rect.width / 2  }
      if (placement === 'left')   { top = rect.top + rect.height / 2;  left = rect.left - GAP             }
      if (placement === 'right')  { top = rect.top + rect.height / 2;  left = rect.right + GAP            }
      setPos({ top, left })
    }, delay)
  }, [disabled, delay, placement])

  const hide = useCallback(() => {
    clearTimeout(timer.current)
    setPos(null)
  }, [])

  const transformMap: Record<TooltipPlacement, string> = {
    top:    'translate(-50%, -100%)',
    bottom: 'translate(-50%, 0%)',
    left:   'translate(-100%, -50%)',
    right:  'translate(0%, -50%)',
  }

  return (
    <>
      <span
        ref={triggerRef}
        className="inline-flex items-center"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
      </span>

      {pos && typeof document !== 'undefined' &&
        createPortal(
          <div
            role="tooltip"
            className={cn('tooltip-chip', className)}
            style={{
              top: pos.top,
              left: pos.left,
              transform: transformMap[placement],
              ...style,
            }}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  )
}
