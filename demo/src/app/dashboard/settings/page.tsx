'use client'

import { useState, type CSSProperties } from 'react'
import { SettingsLayout, SettingsPanel, AlertBanner } from '@lucifer91299/ui'

const SECTIONS = [
  { id: 'org', label: 'Organization' },
  { id: 'security', label: 'Security' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'profile', label: 'Profile' },
]

const THEME_OPTIONS = [
  { value: 'default', label: 'Default (Navy / Saffron / Green)' },
  { value: 'dark', label: 'Dark (Indigo / Amber / Emerald)' },
  { value: 'minimal', label: 'Minimal (Slate / Blue / Green)' },
]

const SIDEBAR_OPTIONS = [
  { value: 'full', label: 'Full — wide sidebar with labels' },
  { value: 'rail', label: 'Rail — icon-only narrow sidebar' },
  { value: 'both', label: 'Both — full on desktop, rail on mobile' },
]

const selectStyle: CSSProperties = {
  width: 'auto',
  padding: '6px 10px',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-sm)',
  background: 'var(--bg)',
  color: 'var(--fg)',
  fontSize: '13px',
  outline: 'none',
}

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)
  const [section, setSection] = useState('org')

  const [projectName, setProjectName] = useState('Portal Demo')
  const [apiUrl, setApiUrl] = useState('http://localhost:3000')
  const [cookieName, setCookieName] = useState('access_token')

  const [twoFa, setTwoFa] = useState(true)
  const [sessionTimeout, setSessionTimeout] = useState('8')

  const [emailAlerts, setEmailAlerts] = useState(true)
  const [approvalAlerts, setApprovalAlerts] = useState(true)

  const [theme, setTheme] = useState('default')
  const [sidebar, setSidebar] = useState('full')
  const [darkMode, setDarkMode] = useState(false)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div style={{ padding: '24px' }}>
      {saved && <AlertBanner variant="success">Settings saved successfully.</AlertBanner>}

      <SettingsLayout
        title="Settings"
        description="Configure your portal appearance and connection settings"
        sections={SECTIONS}
        activeSection={section}
        onSectionChange={setSection}
      >
        {section === 'org' && (
          <SettingsPanel title="Organization">
            <div className="form-field">
              <label>Project name</label>
              <input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
            </div>
            <div className="form-field">
              <label>Backend API URL</label>
              <input value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} />
            </div>
            <div className="form-field">
              <label>JWT cookie name</label>
              <input value={cookieName} onChange={(e) => setCookieName(e.target.value)} />
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
              Save changes
            </button>
          </SettingsPanel>
        )}

        {section === 'security' && (
          <SettingsPanel title="Security">
            <div className="toggle-row">
              <div>
                <strong>Require 2FA for admins</strong>
                <p>Applies to Super Admin and State Admin roles</p>
              </div>
              <button
                type="button"
                className={`toggle ${twoFa ? 'on' : ''}`}
                onClick={() => setTwoFa((v) => !v)}
                aria-pressed={twoFa}
              />
            </div>
            <div className="toggle-row">
              <div>
                <strong>Session timeout</strong>
                <p>Auto sign-out after inactivity</p>
              </div>
              <select
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                style={selectStyle}
              >
                <option value="4">4 hours</option>
                <option value="8">8 hours</option>
                <option value="12">12 hours</option>
              </select>
            </div>
          </SettingsPanel>
        )}

        {section === 'notifications' && (
          <SettingsPanel title="Notifications">
            <div className="toggle-row">
              <div>
                <strong>Email digests</strong>
                <p>Daily summary of platform activity</p>
              </div>
              <button
                type="button"
                className={`toggle ${emailAlerts ? 'on' : ''}`}
                onClick={() => setEmailAlerts((v) => !v)}
                aria-pressed={emailAlerts}
              />
            </div>
            <div className="toggle-row">
              <div>
                <strong>Approval queue alerts</strong>
                <p>Notify when pending approvals exceed threshold</p>
              </div>
              <button
                type="button"
                className={`toggle ${approvalAlerts ? 'on' : ''}`}
                onClick={() => setApprovalAlerts((v) => !v)}
                aria-pressed={approvalAlerts}
              />
            </div>
          </SettingsPanel>
        )}

        {section === 'appearance' && (
          <SettingsPanel title="Appearance">
            <div className="toggle-row">
              <div>
                <strong>Dark mode</strong>
                <p>{darkMode ? 'Dark theme active' : 'Light theme active'}</p>
              </div>
              <button
                type="button"
                className={`toggle ${darkMode ? 'on' : ''}`}
                onClick={() => setDarkMode((v) => !v)}
                aria-pressed={darkMode}
              />
            </div>
            <div className="toggle-row">
              <div>
                <strong>Theme preset</strong>
                <p>Colour palette applied across the dashboard</p>
              </div>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} style={selectStyle}>
                {THEME_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className="toggle-row">
              <div>
                <strong>Sidebar style</strong>
                <p>Choose how the sidebar navigation is displayed</p>
              </div>
              <select value={sidebar} onChange={(e) => setSidebar(e.target.value)} style={selectStyle}>
                {SIDEBAR_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </SettingsPanel>
        )}

        {section === 'profile' && (
          <SettingsPanel title="Profile">
            <div className="form-field">
              <label>SDK</label>
              <input value="@lucifer91299/ui v2.0.0" disabled />
            </div>
            <div className="form-field">
              <label>CLI</label>
              <input value="@lucifer91299/create-portal-app v1.0.4" disabled />
            </div>
            <div className="form-field">
              <label>Demo credentials</label>
              <input value="admin@demo.com / password123" disabled />
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <a href="https://www.npmjs.com/package/@lucifer91299/ui" target="_blank" rel="noopener noreferrer">
                <button type="button" className="btn btn-outline btn-sm">npm package</button>
              </a>
              <a href="https://github.com/aakashkanojiya91299/nexportal" target="_blank" rel="noopener noreferrer">
                <button type="button" className="btn btn-link btn-sm">GitHub</button>
              </a>
            </div>
          </SettingsPanel>
        )}
      </SettingsLayout>
    </div>
  )
}
