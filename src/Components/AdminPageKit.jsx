import React from 'react';
import './admin-kit.css';

export const AdminHero = ({
  badgeIcon, badge, title, subtitle, gradient, meta = [], actions, children,
}) => (
  <header className="ak-hero" style={gradient ? { '--ak-hg': gradient } : undefined}>
    <div>
      {badge && <span className="ak-hero-badge">{badgeIcon}{badge}</span>}
      <h1 className="ak-hero-title">{title}</h1>
      {subtitle && <p className="ak-hero-sub">{subtitle}</p>}
      {meta.length > 0 && (
        <div className="ak-hero-meta">
          {meta.map((m, i) => (
            <span key={i} className="ak-hero-pill">{m}</span>
          ))}
        </div>
      )}
      {children}
    </div>
    {actions && <div className="ak-hero-actions">{actions}</div>}
  </header>
);

export const AdminKpiGrid = ({ children, className = '' }) => (
  <div className={`ak-kpis ${className}`}>{children}</div>
);

export const AdminKpi = ({ icon, value, label, sub, color = '#4f46e5', onClick, active }) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`ak-kpi${onClick ? ' clickable' : ''}${active ? ' active' : ''}`}
      style={{ '--kc': color }}
    >
      <div className="ak-kpi-ico">{icon}</div>
      <div style={{ minWidth: 0 }}>
        <div className="ak-kpi-val">{value}</div>
        <div className="ak-kpi-lbl">{label}</div>
        {sub && <div className="ak-kpi-sub">{sub}</div>}
      </div>
    </Tag>
  );
};

export const AdminCard = ({ title, subtitle, icon, color = '#4f46e5', right, children, bodyStyle, noPad }) => (
  <section className="ak-card" style={{ '--cc': color }}>
    {(title || right) && (
      <div className="ak-card-head">
        <div>
          <h2 className="ak-card-title">{icon}{title}</h2>
          {subtitle && <p className="ak-card-sub">{subtitle}</p>}
        </div>
        {right && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{right}</div>}
      </div>
    )}
    <div className={noPad ? '' : 'ak-card-body'} style={bodyStyle}>{children}</div>
  </section>
);

export const AdminEmpty = ({ icon, title, text, action }) => (
  <div className="ak-empty">
    {icon && <div className="ak-empty-ico">{icon}</div>}
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {action}
  </div>
);

export const csvDownload = (filename, headers, rows) => {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
