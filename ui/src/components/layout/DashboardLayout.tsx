'use client'

import React, { type ReactNode, useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Menu, Settings, Bell, X, Camera, Sun, Moon, LogOut, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Sidebar } from './Sidebar'
import type { NavGroup, UserInfo, PoweredByConfig } from './types'
import type { SidebarVariant } from '../../theme/types'
import type { BreadcrumbItem } from './Breadcrumbs'

export interface DashboardLayoutProps {
  navGroups: NavGroup[]
  sidebar: SidebarVariant
  projectName: string
  logoSrc: string
  logoAlt?: string
  user: UserInfo
  pathname: string
  onLogout: () => void
  poweredBy?: PoweredByConfig
  children: ReactNode
  breadcrumbs?: BreadcrumbItem[]
  breadcrumbHomeHref?: string
  breadcrumbHomeLabel?: string
  defaultCollapsed?: boolean
  settingsHref?: string
  showSettings?: boolean
  notificationsEndpoint?: string
  showNotifications?: boolean
  onNavigate?: (url: string) => void
  headerActions?: ReactNode
  className?: string
  style?: React.CSSProperties
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  Profile Menu Portal
 * ───────────────────────────────────────────────────────────────────────────*/
function ProfileMenu({ user, onLogout }: { user: UserInfo, onLogout: () => void }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ top: 0, left: 0, width: 'auto' })

  const firstName = user.name?.split(/[\s.]+/)[0] || 'User'
  const initials = user.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U'

  useEffect(() => {
    if (!open) return
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) {
      setPos({
        top: rect.bottom + 6,
        left: rect.right - 320, // right aligned
        width: 'min(320px, calc(100vw - 24px))'
      })
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleDocumentClick = (e: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleDocumentClick)
    return () => document.removeEventListener('mousedown', handleDocumentClick)
  }, [open])

  const panel = open ? createPortal(
    <div
      ref={menuRef}
      className="account-panel account-panel-portal"
      role="dialog"
      aria-label="Account menu"
      style={{
        top: pos.top,
        left: 'auto',
        right: '12px',
        width: pos.width,
        position: 'fixed',
        zIndex: 1000,
        backgroundColor: 'var(--bg, #fff)',
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        border: '1px solid var(--border)',
        overflow: 'hidden'
      }}
    >
      <div className="account-panel-header" style={{ display: 'flex', justifyContent: 'flex-end', padding: '10px' }}>
        <button type="button" className="account-panel-close" onClick={() => setOpen(false)} aria-label="Close" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
          <X size={16} strokeWidth={2} />
        </button>
      </div>

      <div className="account-panel-hero" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 0 16px 0' }}>
        <div className="account-panel-avatar-wrap" style={{ position: 'relative', marginBottom: '12px' }}>
          <div className="account-panel-avatar" style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 'bold' }}>
            {initials}
          </div>
          <button type="button" className="account-panel-avatar-edit" style={{ position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: '50%', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Camera size={12} strokeWidth={2} />
          </button>
        </div>
        <h2 className="account-panel-greeting" style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 600 }}>Hi, {firstName}!</h2>
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{user.role}</span>
      </div>

      <div className="account-panel-actions" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', padding: '0 16px 16px' }}>
        <button type="button" className="account-panel-action-btn account-panel-action-btn--signout" onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '8px', border: 'none', background: 'var(--surface-secondary, #f4f4f5)', cursor: 'pointer', width: '100%', justifyContent: 'center' }}>
          <LogOut size={16} strokeWidth={2} style={{ color: 'var(--muted)' }} />
          <span className="account-panel-action-label" style={{ fontWeight: 500 }}>Sign out</span>
        </button>
      </div>
    </div>,
    document.body
  ) : null

  return (
    <div className="profile-menu-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="user-chip"
        onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
        aria-expanded={open}
        aria-haspopup="dialog"
        style={{ display: 'flex', alignItems: 'center', gap: '8px', border: 'none', background: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: '99px' }}
      >
        <div className="avatar" style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 'bold' }}>
          {initials}
        </div>
        <div className="user-chip-info" style={{ textAlign: 'left', display: 'none' }}>
          <span className="user-chip-name" style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--fg)', lineHeight: 1.2 }}>{user.name}</span>
          <span className="user-chip-role" style={{ display: 'block', fontSize: 11, color: 'var(--muted)', lineHeight: 1.2 }}>{user.role}</span>
        </div>
        <ChevronDown size={14} className="user-chip-chevron" aria-hidden style={{ color: 'var(--muted)' }} />
      </button>
      {panel}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  Notifications Bell Portal
 * ───────────────────────────────────────────────────────────────────────────*/
function NotificationsBell({ apiEndpoint, onNavigate }: { apiEndpoint: string, onNavigate?: (url: string) => void }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleDocumentClick = (e: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleDocumentClick)
    return () => document.removeEventListener('mousedown', handleDocumentClick)
  }, [open])

  const menu = open ? createPortal(
    <div
      ref={menuRef}
      className="notif-dropdown notif-dropdown-portal"
      role="menu"
      aria-label="Notifications"
      style={{
        position: 'fixed',
        top: (triggerRef.current?.getBoundingClientRect().bottom || 0) + 6,
        right: '16px',
        width: 'min(320px, calc(100vw - 24px))',
        maxHeight: '360px',
        backgroundColor: 'var(--bg, #fff)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        overflow: 'auto',
        zIndex: 1000
      }}
    >
      <div style={{ padding: '16px', textAlign: 'center', color: 'var(--muted)', fontSize: 12 }}>
        No new notifications.
      </div>
    </div>,
    document.body
  ) : null

  return (
    <div className="profile-menu-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="icon-btn"
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
        style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg)', position: 'relative' }}
      >
        <span className="dot" style={{ position: 'absolute', top: 8, right: 8, width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--warn)' }} />
        <Bell size={18} />
      </button>
      {menu}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  DashboardLayout
 * ───────────────────────────────────────────────────────────────────────────*/
export function DashboardLayout({
  navGroups,
  sidebar,
  projectName,
  logoSrc,
  logoAlt,
  user,
  pathname,
  onLogout,
  poweredBy,
  children,
  breadcrumbs,
  breadcrumbHomeHref,
  breadcrumbHomeLabel,
  defaultCollapsed = false,
  settingsHref = '/dashboard/settings',
  showSettings = true,
  notificationsEndpoint,
  showNotifications = true,
  onNavigate,
  headerActions,
  className,
  style,
}: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('ui-sidebar-collapsed')
    if (saved !== null) setCollapsed(saved === 'true')
  }, [])

  useEffect(() => {
    if (collapsed) document.body.classList.add('sidebar-collapsed')
    else document.body.classList.remove('sidebar-collapsed')
  }, [collapsed])

  const toggleCollapsed = () => {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('ui-sidebar-collapsed', String(next))
  }

  const toggleMobileSidebar = () => setMobileOpen(!mobileOpen)
  const closeMobileSidebar = () => setMobileOpen(false)

  return (
    <div className={cn("shell-layout", className)} style={style}>
      <div className="tricolor" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 300 }} />

      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={closeMobileSidebar}
        aria-hidden
        style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 150,
          opacity: mobileOpen ? 1 : 0, pointerEvents: mobileOpen ? 'auto' : 'none', transition: 'opacity 0.2s'
        }}
      />

      <header id="header" style={{
        position: 'fixed', top: '3px', left: 0, right: 0, height: 'var(--header-h, 48px)',
        backgroundColor: 'var(--bg, #fff)', borderBottom: '1px solid var(--border, #eaeaea)',
        display: 'flex', alignItems: 'center', padding: '0 16px', zIndex: 250
      }}>
        <button type="button" className="header-hamburger" onClick={toggleMobileSidebar} aria-label="Toggle navigation" style={{
          display: 'none', background: 'none', border: 'none', padding: 8, cursor: 'pointer', marginRight: 8
        }}>
          <Menu size={20} />
        </button>

        <a href={breadcrumbHomeHref || '/dashboard'} className="header-brand" onClick={(e) => {
          if (onNavigate) { e.preventDefault(); onNavigate(breadcrumbHomeHref || '/dashboard') }
        }} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
          <img src={logoSrc} alt={logoAlt || projectName} width="32" height="32" style={{ borderRadius: 6 }} />
          <span className="header-brand-name" style={{ fontSize: 15, fontWeight: 600 }}>{projectName}</span>
        </a>

        <div className="header-spacer" aria-hidden style={{ flex: 1 }} />

        <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="header-actions-icons" style={{ display: 'flex', alignItems: 'center' }}>
            {headerActions}
            
            {showNotifications && (
              <NotificationsBell apiEndpoint={notificationsEndpoint || ''} onNavigate={onNavigate} />
            )}
            
            {showSettings && (
              <a
                href={settingsHref}
                title="Settings"
                aria-label="Settings"
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate(settingsHref) } }}
                className="icon-btn"
                style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg)' }}
              >
                <Settings size={18} />
              </a>
            )}
          </div>
          
          <span className="header-actions-sep" aria-hidden style={{ width: 1, height: 24, backgroundColor: 'var(--border)', margin: '0 4px' }} />
          
          <ProfileMenu user={user} onLogout={onLogout} />
        </div>
      </header>

      <aside id="sidebar" className={mobileOpen ? 'open' : ''} style={{
        position: 'fixed', top: 'var(--shell-top, 51px)', left: mobileOpen ? 0 : undefined, bottom: 0,
        width: 'var(--sidebar-w, 228px)', backgroundColor: 'var(--surface-elevated, #fff)',
        borderRight: '1px solid var(--border, #eaeaea)', display: 'flex', flexDirection: 'column',
        zIndex: 200, transition: 'width 0.2s, transform 0.2s', overflow: 'hidden',
        transform: mobileOpen ? 'translateX(0)' : undefined // for mobile it should be translated initially, but handled via CSS media queries normally
      }}>
        <Sidebar
          navGroups={navGroups}
          pathname={pathname}
          onNavigate={onNavigate}
          closeMobileSidebar={closeMobileSidebar}
          poweredBy={poweredBy}
        />
      </aside>

      <main id="main" style={{
        position: 'fixed', top: 'var(--shell-top, 51px)', left: 'var(--sidebar-w, 228px)', right: 0, bottom: 0,
        padding: '16px 24px 16px 20px', display: 'flex', flexDirection: 'column', overflow: 'hidden',
        transition: 'left 0.2s ease'
      }}>
        <div className="shell-content" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="shell-main" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <div className="shell-page" style={{ flex: '1 1 auto', minHeight: 0, overflowX: 'hidden', overflowY: 'auto' }}>
              <div className="shell-page-stack" style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
                <div className="shell-page-body" style={{ flex: '1 1 auto', minHeight: 0 }}>
                  {children}
                </div>
                
                <footer className="page-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginTop: 'auto', padding: '28px 0 4px', flexShrink: 0 }}>
                  {poweredBy ? (
                    <a
                      href={poweredBy.href || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="page-footer-powered"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted, #666)', textDecoration: 'none', fontSize: 11 }}
                    >
                      <span>{poweredBy.text || 'Powered by'}</span>
                      {poweredBy.logoSrc && (
                        <img src={poweredBy.logoSrc} alt="Powered by" className="page-footer-powered-logo" style={{ height: 14, width: 'auto' }} />
                      )}
                    </a>
                  ) : (
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                      &copy; {new Date().getFullYear()} {projectName}
                    </div>
                  )}
                </footer>
              </div>
            </div>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 1024px) {
          #sidebar { transform: translateX(-100%); }
          #sidebar.open { transform: translateX(0); }
          #main { left: 0 !important; }
          .header-hamburger { display: block !important; }
          .user-chip-info { display: none !important; }
        }
      `}} />
    </div>
  )
}
