'use client'

import React, { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, FileUp, Info } from 'lucide-react'
import { cn } from '../../lib/cn'
import { AuthStepper, type AuthStep } from './AuthStepper'
import { Select } from '../ui/Select'
import {
  RequiredMark,
  FieldGroup,
  FieldShell,
  fieldInputClass,
  ShowHideButton,
  AuthSubmitButton,
} from './auth-primitives'
import { GENDER_OPTIONS, INDIAN_STATES } from '../../data/indianStates'

const STEPS: AuthStep[] = [
  { id: 1, title: 'User info', description: 'Identity & contact' },
  { id: 2, title: 'Personal', description: 'Address & family' },
  { id: 3, title: 'Shooting', description: 'Discipline & documents' },
  { id: 4, title: 'Review', description: 'Confirm & submit' },
]

const EVENT_OPTIONS = [
  { value: 'rifle', label: 'Rifle' },
  { value: 'pistol', label: 'Pistol' },
  { value: 'shotgun', label: 'Shotgun' },
  { value: 'running_target', label: 'Running Target' },
]

const EMPTY = {
  stateRepresentation: '',
  firstName: '',
  middleName: '',
  lastName: '',
  dob: '',
  gender: '',
  email: '',
  phone: '',
  altPhone: '',
  aadhar: '',
  fatherName: '',
  motherName: '',
  placeOfBirth: '',
  residentialState: '',
  district: '',
  city: '',
  address: '',
  domicileState: '',
  events: [] as string[],
  education: '',
  affidavitAck: false,
}

export interface ShooterRegistrationFormProps {
  onBack?: () => void
  onComplete?: (data: any) => void
  fullPage?: boolean
}

export function ShooterRegistrationForm({ onBack, onComplete, fullPage = false }: ShooterRegistrationFormProps) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const set = (key: keyof typeof EMPTY) => (e: any) => {
    const v = e.target?.type === 'checkbox' ? e.target.checked : e.target?.value ?? e
    setForm((f) => ({ ...f, [key]: v }))
    setError(null)
  }

  const toggleEvent = (value: string) => {
    setForm((f) => {
      const has = f.events.includes(value)
      return {
        ...f,
        events: has ? f.events.filter((e) => e !== value) : [...f.events, value],
      }
    })
    setError(null)
  }

  const validateStep = (s: number) => {
    if (s === 1) {
      if (!form.stateRepresentation) return 'Select state/unit of representation.'
      if (!form.firstName.trim()) return 'First name is required.'
      if (!form.lastName.trim()) return 'Last name is required.'
      if (!form.dob) return 'Date of birth is required.'
      if (!form.gender) return 'Please select gender.'
      if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return 'Enter a valid email.'
      }
      if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10) {
        return 'Enter a valid 10-digit mobile number.'
      }
      if (!form.aadhar.trim() || form.aadhar.replace(/\D/g, '').length !== 12) {
        return 'Enter a valid 12-digit Aadhaar number.'
      }
    }
    if (s === 2) {
      if (!form.placeOfBirth.trim()) return 'Place of birth is required.'
      if (!form.residentialState) return 'Residential state is required.'
      if (!form.district.trim()) return 'District is required.'
      if (!form.city.trim()) return 'City is required.'
      if (!form.address.trim()) return 'Address is required.'
      if (!form.domicileState) return 'State of domicile is required.'
    }
    if (s === 3) {
      if (form.events.length === 0) return 'Select at least one event type.'
      if (!form.affidavitAck) return 'Confirm affidavit requirement before continuing.'
      if (password.length < 8) return 'Password must be at least 8 characters.'
      if (password !== confirmPassword) return 'Passwords do not match.'
    }
    return null
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const onNext = () => {
    const msg = validateStep(step)
    if (msg) {
      setError(msg)
      return
    }
    setError(null)
    setStep((s) => Math.min(s + 1, STEPS.length))
  }

  const onPrev = () => {
    setError(null)
    if (step === 1) {
      onBack?.()
      return
    }
    setStep((s) => s - 1)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const msg = validateStep(3)
    if (msg) {
      setError(msg)
      setStep(3)
      return
    }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 1000))
    setLoading(false)
    setSubmitted(true)
    onComplete?.({ ...form, password })
  }

  const backControl = onBack && (
    <button
      type="button"
      className="mb-4 flex items-center gap-1.5 self-start text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
      onClick={onPrev}
    >
      <ArrowLeft size={14} aria-hidden="true" />
      {step === 1 ? 'Back to sign in' : 'Previous step'}
    </button>
  )

  if (submitted) {
    return (
      <div className={cn('flex flex-col mx-auto w-full max-w-[480px]', fullPage && 'max-w-[720px]')}>
        <div className="flex flex-col items-center text-center py-8">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600" aria-hidden="true">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">Registration submitted</h1>
          <p className="mb-6 text-sm text-gray-500 max-w-[380px]">
            Shooter ID request for <strong className="text-gray-900">{form.firstName} {form.lastName}</strong> is under review.
            Confirmation will be sent to <strong className="text-gray-900">{form.email.trim()}</strong> after verification.
          </p>
          <div className="mb-8 rounded-xl bg-orange-50/80 p-4 text-xs leading-relaxed text-orange-800 text-left border border-orange-100/50">
            Upload notarised affidavit on 100 stamp paper as per NRAI guidelines. Original must reach NRAI office
            for ID approval.
          </div>
          {onBack && (
            <AuthSubmitButton full className="max-w-[300px]" onClick={onBack}>
              Back to sign in
            </AuthSubmitButton>
          )}
        </div>
      </div>
    )
  }

  const stateOptions = INDIAN_STATES.map((s) => ({ value: s, label: s }))

  return (
    <div className={cn('flex flex-col mx-auto w-full max-w-[480px]', fullPage && 'max-w-[720px]')}>
      {backControl}

      <header className="mb-6">
        <h1 className="mb-1.5 text-2xl font-bold tracking-tight text-gray-900">New Shooter ID Registration</h1>
        <p className="text-sm text-gray-500">
          Athlete registration aligned with NRAI — complete all steps. Fields marked{' '}
          <RequiredMark /> are required.
        </p>
      </header>

      <div className={cn('mb-8', fullPage && 'rounded-2xl border border-gray-100 bg-gray-50/50 p-4')}>
        <AuthStepper
          steps={STEPS}
          currentStep={step}
          variant={fullPage ? 'full' : 'compact'}
        />
      </div>

      <form
        onSubmit={step === 4 ? onSubmit : (e) => { e.preventDefault(); onNext() }}
        className="flex flex-col"
      >
        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600 border border-red-100" role="alert">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">User info</h2>
            
            <FieldGroup label="State / unit of representation" htmlFor="reg-state-rep" required>
              <Select
                options={stateOptions}
                value={form.stateRepresentation}
                onChange={(v) => set('stateRepresentation')(v)}
                placeholder="Select state or unit"
                className="w-full"
              />
            </FieldGroup>

            <div className="grid grid-cols-2 gap-4">
              <FieldGroup label="First name" htmlFor="reg-first" required>
                <FieldShell>
                  <input id="reg-first" className={fieldInputClass} value={form.firstName} onChange={set('firstName')} placeholder="First name" />
                </FieldShell>
              </FieldGroup>
              <FieldGroup label="Middle name" htmlFor="reg-middle">
                <FieldShell>
                  <input id="reg-middle" className={fieldInputClass} value={form.middleName} onChange={set('middleName')} placeholder="Optional" />
                </FieldShell>
              </FieldGroup>
            </div>

            <FieldGroup label="Last name" htmlFor="reg-last" required>
              <FieldShell>
                <input id="reg-last" className={fieldInputClass} value={form.lastName} onChange={set('lastName')} placeholder="Last name" />
              </FieldShell>
            </FieldGroup>

            <div className="grid grid-cols-2 gap-4">
              <FieldGroup label="Date of birth" htmlFor="reg-dob" required>
                <FieldShell>
                  <input type="date" id="reg-dob" className={fieldInputClass} value={form.dob} onChange={set('dob')} max={new Date().toISOString().slice(0, 10)} />
                </FieldShell>
              </FieldGroup>
              <FieldGroup label="Gender" htmlFor="reg-gender" required>
                <Select
                  options={GENDER_OPTIONS}
                  value={form.gender}
                  onChange={(v) => set('gender')(v)}
                  placeholder="Select"
                  className="w-full"
                />
              </FieldGroup>
            </div>

            <FieldGroup label="Aadhaar number" htmlFor="reg-aadhar" required>
              <FieldShell>
                <input id="reg-aadhar" inputMode="numeric" maxLength={12} className={fieldInputClass} value={form.aadhar} onChange={set('aadhar')} placeholder="12-digit Aadhaar" />
              </FieldShell>
            </FieldGroup>

            <FieldGroup label="Email" htmlFor="reg-email" required>
              <FieldShell>
                <input type="email" id="reg-email" className={fieldInputClass} value={form.email} onChange={set('email')} placeholder="Email address" />
              </FieldShell>
            </FieldGroup>

            <div className="grid grid-cols-2 gap-4">
              <FieldGroup label="Mobile" htmlFor="reg-phone" required>
                <FieldShell>
                  <input type="tel" inputMode="numeric" id="reg-phone" className={fieldInputClass} value={form.phone} onChange={set('phone')} placeholder="10-digit mobile" />
                </FieldShell>
              </FieldGroup>
              <FieldGroup label="Alt. mobile" htmlFor="reg-alt-phone">
                <FieldShell>
                  <input type="tel" id="reg-alt-phone" className={fieldInputClass} value={form.altPhone} onChange={set('altPhone')} placeholder="Optional" />
                </FieldShell>
              </FieldGroup>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Personal info</h2>

            <div className="grid grid-cols-2 gap-4">
              <FieldGroup label="Father's name" htmlFor="reg-father">
                <FieldShell>
                  <input id="reg-father" className={fieldInputClass} value={form.fatherName} onChange={set('fatherName')} placeholder="Father's name" />
                </FieldShell>
              </FieldGroup>
              <FieldGroup label="Mother's name" htmlFor="reg-mother">
                <FieldShell>
                  <input id="reg-mother" className={fieldInputClass} value={form.motherName} onChange={set('motherName')} placeholder="Mother's name" />
                </FieldShell>
              </FieldGroup>
            </div>

            <FieldGroup label="Place of birth" htmlFor="reg-pob" required>
              <FieldShell>
                <input id="reg-pob" className={fieldInputClass} value={form.placeOfBirth} onChange={set('placeOfBirth')} placeholder="City / town" />
              </FieldShell>
            </FieldGroup>

            <div className="grid grid-cols-2 gap-4">
              <FieldGroup label="Residential state" htmlFor="reg-rstate" required>
                <Select
                  options={stateOptions}
                  value={form.residentialState}
                  onChange={(v) => set('residentialState')(v)}
                  placeholder="Select state"
                  className="w-full"
                />
              </FieldGroup>
              <FieldGroup label="District" htmlFor="reg-district" required>
                <FieldShell>
                  <input id="reg-district" className={fieldInputClass} value={form.district} onChange={set('district')} placeholder="District" />
                </FieldShell>
              </FieldGroup>
            </div>

            <FieldGroup label="City" htmlFor="reg-city" required>
              <FieldShell>
                <input id="reg-city" className={fieldInputClass} value={form.city} onChange={set('city')} placeholder="City" />
              </FieldShell>
            </FieldGroup>

            <FieldGroup label="Address" htmlFor="reg-address" required>
              <textarea
                id="reg-address"
                value={form.address}
                onChange={set('address')}
                rows={3}
                placeholder="Residential address"
                className="w-full rounded-xl border border-gray-200 bg-gray-50/80 p-3 text-[13px] text-gray-900 outline-none transition-[border-color,box-shadow,background] focus:border-primary focus:bg-white focus:shadow-[0_0_0_3px_var(--primary-soft,rgba(0,0,128,0.12))]"
              />
            </FieldGroup>

            <FieldGroup label="State of domicile" htmlFor="reg-domicile" required>
              <Select
                options={stateOptions}
                value={form.domicileState}
                onChange={(v) => set('domicileState')(v)}
                placeholder="Select domicile state"
                className="w-full"
              />
            </FieldGroup>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Shooting & documents</h2>

            <FieldGroup label="Event type" htmlFor="reg-events" required>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {EVENT_OPTIONS.map((o) => (
                  <label key={o.value} className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-2.5 px-3 text-xs font-semibold text-gray-700 transition hover:border-gray-300 has-[:checked]:border-primary has-[:checked]:bg-primary-soft/30 has-[:checked]:text-primary">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={form.events.includes(o.value)}
                      onChange={() => toggleEvent(o.value)}
                    />
                    <span>{o.label}</span>
                  </label>
                ))}
              </div>
            </FieldGroup>

            <FieldGroup label="Education" htmlFor="reg-education">
              <FieldShell>
                <input id="reg-education" className={fieldInputClass} value={form.education} onChange={set('education')} placeholder="Highest qualification" />
              </FieldShell>
            </FieldGroup>

            <div className="flex items-start gap-2.5 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-800 border border-blue-100">
              <Info className="mt-0.5 shrink-0 text-blue-500" size={16} aria-hidden="true" />
              <p>
                Notarised affidavit on 100 stamp paper is required for all applicants.{' '}
                <a href="https://thenrai.in/Downloads.aspx?link=30" target="_blank" rel="noopener noreferrer" className="font-bold underline hover:text-blue-900">
                  Download format
                </a>
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Profile photo', accept: 'image/*' },
                { label: 'Aadhaar copy', accept: 'image/*,.pdf' },
                { label: 'Affidavit scan', accept: 'image/*,.pdf' },
              ].map((upload, idx) => (
                <label key={idx} className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed border-gray-300 bg-gray-50/50 py-4 px-3 text-center transition hover:border-primary hover:bg-primary-soft/10">
                  <FileUp className="text-gray-400" size={18} aria-hidden="true" />
                  <span className="text-[11px] font-semibold text-gray-700">{upload.label}</span>
                  <input type="file" accept={upload.accept} className="sr-only" />
                </label>
              ))}
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-gray-200 bg-white p-3 transition hover:border-gray-300">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 accent-primary"
                checked={form.affidavitAck}
                onChange={set('affidavitAck')}
              />
              <span className="text-xs font-medium text-gray-700">
                I will submit the notarised affidavit as per NRAI guidelines <RequiredMark />
              </span>
            </label>

            <FieldGroup label="Create password" htmlFor="reg-password" required>
              <FieldShell>
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null) }}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  className={fieldInputClass}
                />
                <ShowHideButton shown={showPass} onToggle={() => setShowPass((p) => !p)} />
              </FieldShell>
            </FieldGroup>

            <FieldGroup label="Confirm password" htmlFor="reg-confirm" required>
              <FieldShell>
                <input
                  id="reg-confirm"
                  type={showPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setError(null) }}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className={fieldInputClass}
                />
              </FieldShell>
            </FieldGroup>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Review & submit</h2>
            <div className="rounded-2xl border border-gray-200 bg-gray-50/50 p-5">
              <p className="mb-4 text-xs font-semibold text-gray-500">Confirm your details before submitting to NRAI.</p>
              <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2 text-xs">
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">Representation</dt><dd className="font-semibold text-gray-900">{form.stateRepresentation}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">Name</dt><dd className="font-semibold text-gray-900">{[form.firstName, form.middleName, form.lastName].filter(Boolean).join(' ')}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">Date of birth</dt><dd className="font-semibold text-gray-900">{form.dob}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">Gender</dt><dd className="font-semibold text-gray-900">{GENDER_OPTIONS.find((g) => g.value === form.gender)?.label}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">Aadhaar</dt><dd className="font-semibold text-gray-900 tabular-nums">{form.aadhar.replace(/(\d{4})(?=\d)/g, '$1 ').trim()}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">Email</dt><dd className="font-semibold text-gray-900">{form.email.trim()}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">Mobile</dt><dd className="font-semibold text-gray-900">{form.phone.trim()}</dd></div>
                <div className="flex flex-col gap-0.5"><dt className="text-gray-500">City</dt><dd className="font-semibold text-gray-900">{form.city}, {form.district}</dd></div>
                <div className="col-span-full flex flex-col gap-0.5"><dt className="text-gray-500">Events</dt><dd className="font-semibold text-gray-900">{form.events.map((e) => EVENT_OPTIONS.find((o) => o.value === e)?.label).join(', ')}</dd></div>
              </dl>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center gap-3 border-t border-gray-100 pt-5">
          {step > 1 && step < 4 && (
            <button
              type="button"
              onClick={onPrev}
              className="flex items-center justify-center rounded-xl bg-gray-100 px-5 py-3 text-[13px] font-semibold text-gray-900 transition hover:bg-gray-200"
            >
              Back
            </button>
          )}
          {step < 4 ? (
            <AuthSubmitButton full className="mt-0">
              Continue
            </AuthSubmitButton>
          ) : (
            <AuthSubmitButton loading={loading} full className="mt-0">
              {loading ? 'Submitting…' : 'Submit registration'}
            </AuthSubmitButton>
          )}
        </div>
      </form>
    </div>
  )
}
