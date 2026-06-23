import type { ReactNode } from 'react'

export interface NavItem {
  label: string
  href: string
  icon?: ReactNode
  badge?: number | string
  /** Optional permission key — consumer filters these before passing navGroups */
  permission?: string
  /** Sub-items trigger a flyout panel on desktop, inline expand on mobile */
  subItems?: NavItem[]
  /** Alias for subItems to support generic tree structures */
  children?: NavItem[]
}

export interface NavGroup {
  heading: string
  groupIcon?: ReactNode
  items: NavItem[]
  seeMoreLimit?: number
}

export interface UserInfo {
  name: string
  role: string
  avatarSrc?: string
  email?: string
}

export interface PoweredByConfig {
  logoSrc: string
  text?: string
  href?: string
}
