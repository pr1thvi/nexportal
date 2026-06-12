'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { FieldGroup, fieldInputClass } from './auth-primitives'

/*
 * Visual captcha (canvas-drawn 5-digit code, click image to refresh).
 *
 * SECURITY NOTE: this is a client-side UX deterrent ONLY — the expected code
 * lives in browser memory and validation happens in JS. It does not protect
 * against bots. Do real verification (e.g. a server captcha) in your submit
 * handler if you need actual protection.
 */

function randomCode() {
  return String(Math.floor(10000 + Math.random() * 90000))
}

function drawCaptcha(canvas: HTMLCanvasElement, code: string) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#f8f9fb'
  ctx.fillRect(0, 0, w, h)

  for (let i = 0; i < 6; i += 1) {
    ctx.strokeStyle = `rgba(30, 80, 160, ${0.15 + Math.random() * 0.25})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, Math.random() * h)
    ctx.lineTo(w, Math.random() * h)
    ctx.stroke()
  }

  const chars = code.split('')
  const gap = w / (chars.length + 1)
  chars.forEach((ch, i) => {
    ctx.save()
    ctx.font = `bold ${16 + Math.floor(Math.random() * 4)}px Georgia, serif`
    ctx.fillStyle = `hsl(${210 + Math.random() * 30}, 55%, ${32 + Math.random() * 12}%)`
    ctx.translate(gap * (i + 1), h / 2 + (Math.random() * 6 - 3))
    ctx.rotate((Math.random() - 0.5) * 0.35)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(ch, 0, 0)
    ctx.restore()
  })
}

export interface CaptchaFieldProps {
  value: string
  onChange: (value: string) => void
  /** Receives the currently displayed code (on mount and every refresh). */
  onCodeReady?: (code: string) => void
  error?: string | null
  label?: string
  className?: string
}

export function CaptchaField({
  value, onChange, onCodeReady, error, label = 'Captcha', className,
}: CaptchaFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [code, setCode] = useState(() => randomCode())

  const refresh = useCallback(() => {
    const next = randomCode()
    setCode(next)
    onChange('')
    onCodeReady?.(next)
  }, [onChange, onCodeReady])

  useEffect(() => { onCodeReady?.(code) }, [code, onCodeReady])
  useEffect(() => { if (canvasRef.current) drawCaptcha(canvasRef.current, code) }, [code])

  return (
    <FieldGroup label={label} htmlFor="captcha-input" required error={error} className={className}>
      <div className="grid grid-cols-[minmax(120px,38%)_minmax(0,1fr)] items-stretch max-[520px]:grid-cols-1">
        <button
          type="button"
          onClick={refresh}
          title="Refresh captcha"
          aria-label="Refresh captcha"
          className={cn(
            'flex min-h-[42px] cursor-pointer items-center justify-center overflow-hidden',
            'rounded-l-[10px] border border-r-0 bg-gray-50/80 transition-colors hover:border-primary',
            'max-[520px]:rounded-[10px] max-[520px]:border-r',
            error ? 'border-red-600' : 'border-gray-200',
          )}
        >
          <canvas ref={canvasRef} width={180} height={42} className="block h-[42px] w-full" />
        </button>
        <div
          className={cn(
            'flex items-center rounded-r-[10px] border bg-gray-50/80 transition-colors',
            'focus-within:border-primary focus-within:bg-white',
            'max-[520px]:mt-1.5 max-[520px]:rounded-[10px]',
            error ? 'border-red-600' : 'border-gray-200',
          )}
        >
          <input
            id="captcha-input"
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 5))}
            placeholder="CAPTCHA"
            autoComplete="off"
            className={cn(fieldInputClass, 'pl-3 tracking-[0.06em]')}
          />
        </div>
      </div>
    </FieldGroup>
  )
}

/** Client-side check of the captcha input. Returns an error message or null. */
export function validateCaptchaInput(input: string, expectedCode: string): string | null {
  if (!input.trim()) return 'Please enter valid captcha code.'
  if (!/^\d{5}$/.test(input.trim())) return 'Please enter valid captcha code.'
  if (input.trim() !== expectedCode) return 'Sorry, the CAPTCHA code entered was incorrect!'
  return null
}
