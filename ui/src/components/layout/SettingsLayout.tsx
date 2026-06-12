import React from 'react';
import { cn } from '../../lib/cn';

export interface SettingsSection {
  id: string;
  label: string;
}

export interface SettingsLayoutProps {
  title?: string;
  description?: string;
  sections: SettingsSection[];
  activeSection: string;
  onSectionChange: (id: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function SettingsLayout({
  title = 'Settings',
  description = 'Organization, security, and preferences',
  sections,
  activeSection,
  onSectionChange,
  children,
  className,
}: SettingsLayoutProps) {
  return (
    <div className={className}>
      <div className="page-toolbar">
        <div>
          <h1 className="page-title">{title}</h1>
          {description && <p className="page-meta">{description}</p>}
        </div>
      </div>

      <div className="settings-layout">
        <nav className="settings-nav">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`settings-nav-item ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => onSectionChange(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>
        
        <div className="settings-panels">
          {children}
        </div>
      </div>
    </div>
  );
}

export interface SettingsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  children: React.ReactNode;
}

export function SettingsPanel({ title, children, className, ...props }: SettingsPanelProps) {
  return (
    <div className={cn("panel", className)} {...props}>
      <div className="panel-head">
        <span className="panel-title">{title}</span>
      </div>
      <div className="panel-body">
        {children}
      </div>
    </div>
  );
}
