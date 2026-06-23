'use client'

import React, { useState, useEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { createPortal } from 'react-dom'
import type { NavGroup, NavItem } from './types'

function getChildren(item: NavItem): NavItem[] | undefined {
  return item.children || item.subItems
}

function itemHasChildren(item: NavItem) {
  const children = getChildren(item)
  return Array.isArray(children) && children.length > 0
}

function isPathActive(pathname: string, href?: string) {
  if (!href) return false
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

function hasActiveDescendant(item: NavItem, pathname: string): boolean {
  if (item.href && isPathActive(pathname, item.href)) return true
  if (!itemHasChildren(item)) return false
  const children = getChildren(item)
  return children!.some((child) => hasActiveDescendant(child, pathname))
}

function countNavRows(items?: NavItem[]): number {
  if (!items) return 0
  return items.reduce((total, item) => {
    if (itemHasChildren(item)) return total + 1 + countNavRows(getChildren(item))
    return total + 1
  }, 0)
}

function NavItemLink({
  item,
  closeMobileSidebar,
  onNavigate,
  isChild = false,
  depth = 1,
  skipTooltip = false,
  pathname,
}: {
  item: NavItem
  closeMobileSidebar?: () => void
  onNavigate?: (url: string) => void
  isChild?: boolean
  depth?: number
  skipTooltip?: boolean
  pathname: string
}) {
  const depthClass = depth >= 3 ? ' nav-item-depth-3' : isChild ? ' nav-item-sub' : ''
  const isActive = isPathActive(pathname, item.href)

  const handleClick = (e: React.MouseEvent) => {
    if (item.href && onNavigate) {
      e.preventDefault()
      onNavigate(item.href)
    }
    closeMobileSidebar?.()
  }

  const link = (
    <a
      href={item.href || '#'}
      className={`nav-item${isActive ? ' active' : ''}${depthClass}`}
      onClick={handleClick}
      title={skipTooltip ? undefined : item.label}
    >
      {item.icon ? <span className="nav-icon-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.icon}</span> : null}
      <span className="nav-label">{item.label}</span>
      {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
    </a>
  )

  return link // We omit NavTooltip for simplicity, native title works well
}

function NavSubParent({
  item,
  closeMobileSidebar,
  onNavigate,
  pathname,
  depth = 2,
  flyout = false,
}: {
  item: NavItem
  closeMobileSidebar?: () => void
  onNavigate?: (url: string) => void
  pathname: string
  depth?: number
  flyout?: boolean
}) {
  const childActive = hasActiveDescendant(item, pathname)
  const [open, setOpen] = useState(childActive)

  useEffect(() => {
    if (childActive) setOpen(true)
  }, [childActive, pathname])

  if (flyout) {
    return (
      <div className={`nav-flyout-group${open ? ' open' : ''}${childActive ? ' has-active-child' : ''}`}>
        <button
          type="button"
          className="nav-flyout-parent"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          style={{
            display: 'flex', alignItems: 'center', width: '100%', padding: '8px 12px',
            background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
            color: childActive ? 'var(--fg)' : 'var(--fg-2)', fontWeight: childActive ? 600 : 500
          }}
        >
          {item.icon ? <span style={{ marginRight: 10, opacity: 0.85, display: 'flex' }}>{item.icon}</span> : null}
          <span className="nav-flyout-label" style={{ flex: 1 }}>{item.label}</span>
          <ChevronDown size={14} className="nav-flyout-chevron" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
        </button>
        {open ? (
          <div className="nav-flyout-sub" style={{ paddingLeft: 24 }}>
            <NavSubTree
              items={getChildren(item)!}
              closeMobileSidebar={closeMobileSidebar}
              onNavigate={onNavigate}
              pathname={pathname}
              depth={depth + 1}
              flyout
            />
          </div>
        ) : null}
      </div>
    )
  }

  const subOpen = open || childActive

  return (
    <div className={`nav-sub-group${subOpen ? ' open' : ''}${childActive ? ' has-active-child' : ''}`}>
      <button
        type="button"
        className="nav-item nav-sub-parent"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={subOpen}
      >
        {item.icon ? <span className="nav-icon-wrap" style={{ display: 'flex' }}>{item.icon}</span> : null}
        <span className="nav-label">{item.label}</span>
        {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
        <ChevronDown size={12} className="nav-chevron nav-chevron-sub" />
      </button>
      <div className="nav-sub-sub">
        <NavSubTree
          items={getChildren(item)!}
          closeMobileSidebar={closeMobileSidebar}
          onNavigate={onNavigate}
          pathname={pathname}
          depth={depth + 1}
        />
      </div>
    </div>
  )
}

function NavSubTree({
  items,
  closeMobileSidebar,
  onNavigate,
  pathname,
  depth = 2,
  flyout = false,
}: {
  items: NavItem[]
  closeMobileSidebar?: () => void
  onNavigate?: (url: string) => void
  pathname: string
  depth?: number
  flyout?: boolean
}) {
  return items.map((child) => {
    if (itemHasChildren(child)) {
      return (
        <NavSubParent
          key={child.label}
          item={child}
          closeMobileSidebar={closeMobileSidebar}
          onNavigate={onNavigate}
          pathname={pathname}
          depth={depth}
          flyout={flyout}
        />
      )
    }
    if (flyout) {
      const isActive = isPathActive(pathname, child.href)
      return (
        <a
          key={child.href || child.label}
          href={child.href || '#'}
          className={`nav-flyout-item${isActive ? ' active' : ''}`}
          onClick={(e) => {
            if (child.href && onNavigate) {
              e.preventDefault()
              onNavigate(child.href)
            }
            closeMobileSidebar?.()
          }}
        >
          {child.icon ? <span style={{ marginRight: 10, display: 'flex' }}>{child.icon}</span> : null}
          <span className="nav-flyout-label">{child.label}</span>
        </a>
      )
    }
    return (
      <NavItemLink
        key={child.href || child.label}
        item={child}
        closeMobileSidebar={closeMobileSidebar}
        onNavigate={onNavigate}
        pathname={pathname}
        isChild
        depth={depth}
        skipTooltip
      />
    )
  })
}

function NavParent({
  item,
  closeMobileSidebar,
  onNavigate,
  pathname
}: {
  item: NavItem
  closeMobileSidebar?: () => void
  onNavigate?: (url: string) => void
  pathname: string
}) {
  const childActive = hasActiveDescendant(item, pathname)
  const [open, setOpen] = useState(childActive)

  useEffect(() => {
    if (childActive) setOpen(true)
  }, [childActive, pathname])

  const subOpen = open || childActive

  return (
    <div className={`nav-group${subOpen ? ' open' : ''}${childActive ? ' has-active-child' : ''}`}>
      <div className="nav-tooltip-anchor">
        <button
          type="button"
          className="nav-item nav-parent"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={item.label}
        >
          {item.icon ? <span className="nav-icon-wrap" style={{ display: 'flex' }}>{item.icon}</span> : null}
          <span className="nav-label">{item.label}</span>
          {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
          <ChevronDown size={14} className="nav-chevron" />
        </button>
      </div>

      <div className="nav-sub">
        <NavSubTree
          items={getChildren(item)!}
          closeMobileSidebar={closeMobileSidebar}
          onNavigate={onNavigate}
          pathname={pathname}
          depth={2}
        />
      </div>
    </div>
  )
}

function NavSectionCmp({
  group,
  closeMobileSidebar,
  onNavigate,
  pathname
}: {
  group: NavGroup
  closeMobileSidebar?: () => void
  onNavigate?: (url: string) => void
  pathname: string
}) {
  const limit = group.seeMoreLimit ?? group.items.length
  const needsSeeMore = group.items.length > limit
  const [expanded, setExpanded] = useState(false)
  const visibleItems = needsSeeMore && !expanded ? group.items.slice(0, limit) : group.items
  const hiddenCount = group.items.length - limit

  return (
    <div className="nav-block">
      {group.heading && <div className="nav-section">{group.heading}</div>}
      {visibleItems.map((item) => {
        if (itemHasChildren(item)) {
          return (
            <NavParent
              key={item.label}
              item={item}
              closeMobileSidebar={closeMobileSidebar}
              onNavigate={onNavigate}
              pathname={pathname}
            />
          )
        }
        return (
          <NavItemLink
            key={item.href || item.label}
            item={item}
            closeMobileSidebar={closeMobileSidebar}
            onNavigate={onNavigate}
            pathname={pathname}
          />
        )
      })}
      {needsSeeMore ? (
        <button
          type="button"
          className="nav-see-more"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'none', border: 'none',
            fontSize: 12, fontWeight: 500, color: 'var(--muted)', cursor: 'pointer', width: '100%', textAlign: 'left'
          }}
        >
          <ChevronDown size={14} className={`nav-see-more-icon${expanded ? ' open' : ''}`} style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
          <span className="nav-label">
            {expanded ? 'See less' : `See more (${hiddenCount})`}
          </span>
        </button>
      ) : null}
    </div>
  )
}

export interface SidebarProps {
  navGroups: NavGroup[]
  pathname: string
  onNavigate?: (url: string) => void
  closeMobileSidebar?: () => void
  projectName?: string
  logoSrc?: string
  logoAlt?: string
  projectSubtitle?: string
  collapsed?: boolean
}

export function Sidebar({
  navGroups,
  pathname,
  onNavigate,
  closeMobileSidebar,
  projectName,
  logoSrc,
  logoAlt,
  projectSubtitle,
  collapsed,
}: SidebarProps) {
  return (
    <div className="sidebar-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
      <div className="sidebar-scroll-inner" style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
        
        {navGroups.map((group, i) => (
          <NavSectionCmp
            key={group.heading || i}
            group={group}
            closeMobileSidebar={closeMobileSidebar}
            onNavigate={onNavigate}
            pathname={pathname}
          />
        ))}

        {logoSrc && projectName && (
          <div className="sidebar-menu-brand">
            <div className="sidebar-footer-brand" title={collapsed ? (projectSubtitle || projectName) : undefined}>
              <img src={logoSrc} alt={logoAlt || ''} className="sidebar-footer-brand-logo" width={28} height={28} />
              <div className="sidebar-footer-brand-text">
                <div className="sidebar-footer-brand-name-row">
                  <span className="sidebar-footer-brand-name">{projectName}</span>
                  <span className="sidebar-footer-copyright">© {new Date().getFullYear()}</span>
                </div>
                {projectSubtitle && <div className="sidebar-footer-brand-sub">{projectSubtitle}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
