'use client'

import { useMemo, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, ChevronRight, X, Eye, EyeOff } from 'lucide-react'

// ── Static mock data (mirrors nrai_template getUserProfile) ───────────────────

const MOCK_PROFILE = {
  id: 'U-1015',
  name: 'Vikram Singh',
  email: 'vikram@nrai.in',
  role: 'Super Admin',
  adminRole: 'Super Admin',
  state: 'National',
  status: 'Active' as 'Active' | 'Suspended' | 'Invited',
  lastActive: 'Just now',
  phone: '+91 98765 43210',
  recoveryEmail: 'vikram.recovery@nrai.in',
  recoveryPhone: '+91 98765 43211',
  created: 'Sep 28, 2018',
  lastSignIn: 'Just now',
  orgUnit: 'National · Platform operations',
  groups: {
    member: ['Super Admins', 'Security policy'],
    owner: ['All domains'],
    manager: ['ACL menu editors'],
  },
  privileges: 117,
  licencesActive: 0,
  pendingApprovals: 18,
  initials: 'VS',
  avatarUrl: null as string | null,
}

type Profile = typeof MOCK_PROFILE

function getStoredProfile(): Profile {
  try {
    const edits = JSON.parse(sessionStorage.getItem('nexportal-profile-edits') || '{}')
    const merged = { ...MOCK_PROFILE, ...edits }
    const initials = (merged.name || '')
      .split(' ')
      .map((p: string) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    return { ...merged, initials }
  } catch {
    return MOCK_PROFILE
  }
}

// ── CollapsibleCard ─────────────────────────────────────────────────────────

function CollapsibleCard({
  title,
  defaultOpen = true,
  children,
  footer,
}: {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="profile-card">
      <button type="button" className="profile-card-head" onClick={() => setOpen((o) => !o)}>
        <span>{title}</span>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
      {open && (
        <>
          <div className="profile-card-body">{children}</div>
          {footer ? <div className="profile-card-foot">{footer}</div> : null}
        </>
      )}
    </section>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const [trigger, setTrigger] = useState(0)
  const [actionMsg, setActionMsg] = useState('')
  const [avatarHovered, setAvatarHovered] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const profile = useMemo(() => getStoredProfile(), [trigger])

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    recoveryEmail: '',
    recoveryPhone: '',
  })

  const fileInputRef = useRef<HTMLInputElement>(null)

  const [resetModalOpen, setResetModalOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordError, setPasswordError] = useState('')
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      try {
        const edits = JSON.parse(sessionStorage.getItem('nexportal-profile-edits') || '{}')
        edits.avatarUrl = dataUrl
        sessionStorage.setItem('nexportal-profile-edits', JSON.stringify(edits))
        setTrigger((t) => t + 1)
        setActionMsg('Profile photo updated successfully')
        setTimeout(() => setActionMsg(''), 3000)
      } catch {
        console.error('Failed to save avatar')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleStartEdit = () => {
    setFormData({
      name: profile.name || '',
      email: profile.email || '',
      phone: profile.phone || '',
      recoveryEmail: profile.recoveryEmail || '',
      recoveryPhone: profile.recoveryPhone || '',
    })
    setIsEditing(true)
  }

  const handleCancelEdit = () => setIsEditing(false)

  const handleSaveEdit = (e?: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault()
    try {
      const edits = JSON.parse(sessionStorage.getItem('nexportal-profile-edits') || '{}')
      Object.assign(edits, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        recoveryEmail: formData.recoveryEmail,
        recoveryPhone: formData.recoveryPhone,
      })
      sessionStorage.setItem('nexportal-profile-edits', JSON.stringify(edits))
    } catch {
      console.error('Failed to save profile edits')
    }
    setIsEditing(false)
    setActionMsg('Profile updated successfully')
    setTimeout(() => setActionMsg(''), 3000)
    setTrigger((t) => t + 1)
  }

  const handlePasswordResetSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordError('Please fill in all fields.')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.')
      return
    }
    setResetModalOpen(false)
    setActionMsg('Password reset successfully (demo)')
    setTimeout(() => setActionMsg(''), 3200)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="profile-page">
      {actionMsg ? <div className="profile-toast">{actionMsg}</div> : null}

      {/* Page toolbar */}
      <div className="page-toolbar" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-meta">Manage personal information and security settings</p>
        </div>
        <div className="toolbar-actions">
          {!isEditing ? (
            <>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
                  setPasswordError('')
                  setShowOldPassword(false)
                  setShowNewPassword(false)
                  setShowConfirmPassword(false)
                  setResetModalOpen(true)
                }}
              >
                Reset password
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleStartEdit}
              >
                Edit Profile
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleCancelEdit}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSaveEdit()}>
                Save Profile
              </button>
            </>
          )}
        </div>
      </div>

      {/* Profile layout */}
      <form onSubmit={handleSaveEdit} className="profile-layout">
        {/* ── Sidebar ─────────────────────────────────────────────── */}
        <aside className="profile-sidebar">
          <div className="profile-identity panel">
            <div className="profile-identity-head">
              {/* Avatar */}
              <div
                className="profile-avatar"
                style={{
                  position: 'relative',
                  cursor: isEditing ? 'pointer' : 'default',
                  overflow: 'hidden',
                }}
                onClick={() => isEditing && fileInputRef.current?.click()}
                onMouseEnter={() => isEditing && setAvatarHovered(true)}
                onMouseLeave={() => setAvatarHovered(false)}
                aria-label="Upload profile photo"
                role={isEditing ? 'button' : 'img'}
                tabIndex={isEditing ? 0 : -1}
                onKeyDown={(e) => {
                  if (isEditing && (e.key === 'Enter' || e.key === ' '))
                    fileInputRef.current?.click()
                }}
              >
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span>{profile.initials}</span>
                )}
                {/* Hover overlay (edit mode) */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.65)',
                    color: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: isEditing && avatarHovered ? 1 : 0,
                    transition: 'opacity 0.2s ease-in-out',
                    fontSize: '9px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    pointerEvents: 'none',
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    style={{ marginBottom: 3 }}
                  >
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                  Upload
                </div>
              </div>

              {/* Name / email */}
              {!isEditing ? (
                <>
                  <h1 className="profile-name">{profile.name}</h1>
                  <a className="profile-email" href={`mailto:${profile.email}`}>
                    {profile.email}
                  </a>
                </>
              ) : (
                <>
                  <div style={{ margin: '8px auto', maxWidth: '240px' }}>
                    <input
                      type="text"
                      className="input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      style={{ textAlign: 'center', fontWeight: 600, fontSize: '15px' }}
                      placeholder="Display Name"
                    />
                  </div>
                  <div style={{ margin: '4px auto 8px', maxWidth: '240px' }}>
                    <input
                      type="email"
                      className="input"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      style={{ textAlign: 'center', fontSize: '12px' }}
                      placeholder="Email Address"
                    />
                  </div>
                </>
              )}

              <p
                className={`profile-status ${
                  profile.status === 'Active'
                    ? 'ok'
                    : profile.status === 'Suspended'
                    ? 'danger'
                    : 'warn'
                }`}
              >
                {profile.status}
              </p>
            </div>

            {/* Meta list */}
            <dl className="profile-meta-list">
              <div>
                <dt>Last sign in</dt>
                <dd>{profile.lastSignIn}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{profile.created}</dd>
              </div>
              <div>
                <dt>Organizational unit</dt>
                <dd>{profile.orgUnit}</dd>
              </div>
              {isEditing ? (
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <input
                      type="text"
                      className="input"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      style={{ fontSize: '12px', padding: '4px 8px' }}
                      placeholder="Add phone number"
                    />
                  </dd>
                </div>
              ) : profile.phone ? (
                <div>
                  <dt>Phone</dt>
                  <dd>{profile.phone}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────────── */}
        <div className="profile-main">
          {/* Recovery information */}
          <CollapsibleCard
            title="Recovery information"
            footer={
              <div className="profile-inline-links">
                <a href="/dashboard/settings">Password settings</a>
                <a href="/dashboard/settings">Application integrations</a>
              </div>
            }
          >
            <div
              className="profile-field-row"
              style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-soft)' }}
            >
              <span className="profile-field-label" style={{ width: '150px', flexShrink: 0 }}>
                Recovery email
              </span>
              <span className="profile-field-value" style={{ flex: 1 }}>
                {isEditing ? (
                  <input
                    type="email"
                    className="input"
                    value={formData.recoveryEmail}
                    onChange={(e) => setFormData({ ...formData, recoveryEmail: e.target.value })}
                    style={{ fontSize: '12px', padding: '6px 10px', width: '100%', maxWidth: '360px' }}
                    placeholder="Add recovery email"
                  />
                ) : (
                  profile.recoveryEmail || (
                    <button type="button" className="btn-link btn-sm">
                      Add a recovery email
                    </button>
                  )
                )}
              </span>
            </div>
            <div
              className="profile-field-row"
              style={{ display: 'flex', alignItems: 'center', padding: '10px 0' }}
            >
              <span className="profile-field-label" style={{ width: '150px', flexShrink: 0 }}>
                Recovery phone
              </span>
              <span className="profile-field-value" style={{ flex: 1 }}>
                {isEditing ? (
                  <input
                    type="text"
                    className="input"
                    value={formData.recoveryPhone}
                    onChange={(e) => setFormData({ ...formData, recoveryPhone: e.target.value })}
                    style={{ fontSize: '12px', padding: '6px 10px', width: '100%', maxWidth: '360px' }}
                    placeholder="Add recovery phone"
                  />
                ) : (
                  profile.recoveryPhone || (
                    <button type="button" className="btn-link btn-sm">
                      Add a recovery phone
                    </button>
                  )
                )}
              </span>
            </div>
          </CollapsibleCard>

          {/* Groups */}
          <CollapsibleCard
            title="Groups"
            footer={
              <div className="profile-inline-links">
                <button type="button" className="btn-link btn-sm">
                  Add to groups
                </button>
                <a href="/dashboard/users">View all groups</a>
              </div>
            }
          >
            <p className="profile-summary-line">
              <strong>Member of {profile.groups.member.length} groups</strong>
              {profile.groups.member.length ? ` — ${profile.groups.member.join(', ')}` : ''}
            </p>
            <p className="profile-summary-line muted">
              Owner of {profile.groups.owner.length} groups
              {profile.groups.owner.length ? ` — ${profile.groups.owner.join(', ')}` : ''}
            </p>
            <p className="profile-summary-line muted">
              Manager of {profile.groups.manager.length} groups
            </p>
          </CollapsibleCard>

          {/* Admin roles */}
          <CollapsibleCard
            title="Admin roles and privileges"
            footer={
              <div className="profile-inline-links">
                <a href="/dashboard/settings">View role details</a>
                <a href="/dashboard/users">Admin role assignments</a>
              </div>
            }
          >
            <p className="profile-summary-line">
              <strong>{profile.adminRole}</strong>
            </p>
            <p className="profile-summary-line muted">
              {profile.privileges} Admin console privileges
            </p>
            <p className="profile-summary-line muted">State scope: {profile.state}</p>
          </CollapsibleCard>

          {/* Licences & compliance */}
          <CollapsibleCard title="Licences & compliance" defaultOpen={false}>
            <p className="profile-summary-line">
              Active licences: <span className="num">{profile.licencesActive}</span>
            </p>
            <p className="profile-summary-line muted">
              Pending approvals: <span className="num">{profile.pendingApprovals}</span>
            </p>
          </CollapsibleCard>
        </div>
      </form>

      {/* Hidden file input for avatar upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {/* Reset password modal */}
      {resetModalOpen &&
        createPortal(
          <div
            className="modal-overlay"
            role="presentation"
            onMouseDown={() => setResetModalOpen(false)}
            style={{ zIndex: 9999 }}
          >
            <form
              className="modal-sheet"
              onSubmit={handlePasswordResetSave}
              onMouseDown={(e) => e.stopPropagation()}
              style={{ maxWidth: '400px', width: '100%' }}
            >
              <header className="modal-head">
                <h2 className="modal-title">Reset Password</h2>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setResetModalOpen(false)}
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </header>

              <div
                className="modal-body"
                style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '24px' }}
              >
                <p style={{ fontSize: '12px', color: 'var(--muted)', margin: '0 0 8px' }}>
                  Enter the password details for {profile.name} below.
                </p>

                {/* Old Password */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--fg-2)' }}>
                    Old Password
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                    <input
                      type={showOldPassword ? 'text' : 'password'}
                      className="input"
                      style={{ paddingRight: '36px' }}
                      value={passwordForm.oldPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      style={{ position: 'absolute', right: '10px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', opacity: 0.7, transition: 'opacity 0.2s' }}
                      aria-label={showOldPassword ? 'Hide password' : 'Show password'}
                    >
                      {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--fg-2)' }}>
                    New Password
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      className="input"
                      style={{ paddingRight: '36px' }}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      style={{ position: 'absolute', right: '10px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', opacity: 0.7, transition: 'opacity 0.2s' }}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--fg-2)' }}>
                    Confirm New Password
                  </label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      className="input"
                      style={{ paddingRight: '36px' }}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{ position: 'absolute', right: '10px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', opacity: 0.7, transition: 'opacity 0.2s' }}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {passwordError && (
                  <p style={{ color: 'var(--danger)', fontSize: '11px', margin: '4px 0 0', fontWeight: 500 }}>
                    {passwordError}
                  </p>
                )}
              </div>

              <footer className="modal-foot">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setResetModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Reset Password
                </button>
              </footer>
            </form>
          </div>,
          document.body
        )}
    </div>
  )
}
