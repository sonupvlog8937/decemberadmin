import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import AnimatedNumber from "../../../Components/AnimatedNumber";

export const ORDER_STATUS_OPTIONS = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export const STATUS_STYLE_MAP = {
  pending:   { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b", label: "Pending" },
  confirmed: { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6", label: "Confirmed" },
  shipped:   { bg: "#ede9fe", text: "#6b21a8", dot: "#8b5cf6", label: "Shipped" },
  delivered: { bg: "#dcfce7", text: "#166534", dot: "#10b981", label: "Delivered" },
  cancelled: { bg: "#ffe4e6", text: "#9f1239", dot: "#f43f5e", label: "Cancelled" },
  refunded:  { bg: "#f1f5f9", text: "#334155", dot: "#64748b", label: "Refunded" },
};

// ─── Formatters ──────────────────────────────────────────────────────────────
export const fmtNum = (n) => Number(n || 0).toLocaleString("en-IN");

export const fmtCurrencyCompact = (n) => {
  const v = Number(n || 0);
  if (!v) return "₹0";
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)}Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}K`;
  return `₹${fmtNum(Math.round(v))}`;
};

export const fmtCurrencyFull = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export const exportOrdersCsv = (orders = [], filenamePrefix = "zeedaddy_orders") => {
  if (!orders.length) return false;
  const header = ["Order ID", "Customer", "Phone", "Payment", "Amount", "Status", "Date"];
  const csvRows = orders.map((o) => [
    o?._id || "",
    o?.userId?.name || o?.customerName || "",
    o?.delivery_address?.mobile || o?.customerPhone || "",
    o?.paymentId ? "Online" : "COD",
    o?.totalAmt || 0,
    o?.order_status || "",
    o?.createdAt ? String(o.createdAt).split("T")[0] : "",
  ]);
  const csvContent = [header, ...csvRows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filenamePrefix}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  return true;
};

// ─── Visibility-Aware Polling Hook ───────────────────────────────────────────
export const useVisibilityPolling = (callback, intervalMs = 60000, enabled = true) => {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!enabled || !intervalMs) return undefined;

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        cbRef.current?.();
      }
    }, intervalMs);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        cbRef.current?.();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [intervalMs, enabled]);
};

// ─── Crisp SVG Icon Set ──────────────────────────────────────────────────────
export const IconBox      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
export const IconOrders   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>;
export const IconPending  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
export const IconDelivery = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>;
export const IconUsers    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
export const IconRevenue  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>;
export const IconCategory = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
export const IconConfirm  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><polyline points="20 6 9 17 4 12"/></svg>;
export const IconTag      = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;
export const IconTicket   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M2 9a3 3 0 010 6v2a2 2 0 002 2h16a2 2 0 002-2v-2a3 3 0 010-6V7a2 2 0 00-2-2H4a2 2 0 00-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/></svg>;
export const IconWallet   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M21 12V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2v-5"/><path d="M21 12h-6a2 2 0 000 4h6v-4z"/></svg>;
export const IconPercent  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>;
export const IconStore    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v10a1 1 0 001 1h14a1 1 0 001-1V9"/><path d="M9 20v-6h6v6"/></svg>;
export const IconCancel   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>;
export const IconStar     = ({ fill = false, size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
export const IconRefresh  = ({ spin }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
    style={spin ? { animation: "spin360 .7s linear infinite" } : {}}>
    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
  </svg>
);
export const IconArrowRight = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>;

// ─── Stat Card ───────────────────────────────────────────────────────────────
export const StatCard = React.memo(({
  icon, label, value, accent, badge, badgeTone = "indigo",
  subLabel, delay = 0, loading, to, onClick,
}) => {
  const interactive = Boolean(to || onClick);
  const inner = (
    <>
      <div className="stat-card__top">
        <div className="stat-card__icon">{icon}</div>
        {badge && !loading && (
          <span className={`stat-card__badge stat-card__badge--${badgeTone}`}>{badge}</span>
        )}
      </div>
      {loading
        ? <div className="stat-card__skel" />
        : <div className="stat-card__value"><AnimatedNumber value={value} /></div>
      }
      <div className="stat-card__label">{label}</div>
      {subLabel && <div className="stat-card__sublabel">{subLabel}</div>}
      {interactive && <span className="stat-card__chev">→</span>}
      <div className="stat-card__bar"><span className="stat-card__bar-fill" /></div>
    </>
  );

  const style = { "--ac": accent, "--delay": `${delay}ms` };
  const cls = `stat-card${interactive ? " stat-card--clickable" : ""}`;

  if (to) return <Link to={to} className={cls} style={style}>{inner}</Link>;
  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } }}
        className={cls}
        style={style}
      >
        {inner}
      </div>
    );
  }
  return <div className={cls} style={style}>{inner}</div>;
});

// ─── Inline Status Select ────────────────────────────────────────────────────
export const StatusSelect = ({ orderId, value, onChange, disabled, options = ORDER_STATUS_OPTIONS }) => {
  const key = (value || "pending").toLowerCase();
  const s = STATUS_STYLE_MAP[key] || { bg: "#f1f5f9", text: "#475569", dot: "#94a3b8" };
  return (
    <select
      className="dash-status-select"
      value={options.includes(key) ? key : "pending"}
      disabled={disabled}
      onChange={(e) => onChange(orderId, e.target.value)}
      style={{ background: s.bg, color: s.text, borderColor: `${s.dot}55` }}
      aria-label={`Change status for order ${String(orderId || "").slice(-6)}`}
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt.charAt(0).toUpperCase() + opt.slice(1)}
        </option>
      ))}
    </select>
  );
};

// ─── Sync Toolbar ────────────────────────────────────────────────────────────
export const SyncToolbar = ({
  statusText,
  lastSync,
  refreshing,
  onRefresh,
  autoRefresh,
  onToggleAutoRefresh,
}) => (
  <div className="dash-syncbar">
    <div className="dash-syncbar__left">
      <span className="dash-syncbar__dot" />
      <span>{statusText}</span>
      {lastSync && (
        <span className="dash-syncbar__time">
          · Synced {lastSync.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </span>
      )}
    </div>
    <div className="dash-chart-controls">
      {typeof onToggleAutoRefresh === "function" && (
        <button
          type="button"
          className={`dash-auto-pill${autoRefresh ? " on" : ""}`}
          onClick={onToggleAutoRefresh}
        >
          <span className="dash-auto-pill__dot" />
          Auto-Refresh: {autoRefresh ? "ON" : "OFF"}
        </button>
      )}
      <button type="button" className="dash-refresh-btn" onClick={onRefresh} disabled={refreshing}>
        <IconRefresh spin={refreshing} /> {refreshing ? "Syncing…" : "Force Refresh"}
      </button>
    </div>
  </div>
);

// ─── Quick Actions Grid ──────────────────────────────────────────────────────
export const QuickActionsGrid = ({ items = [] }) => (
  <div className="qa-grid">
    {items.map((it, i) =>
      it.onClick ? (
        <button
          key={it.label}
          type="button"
          onClick={it.onClick}
          className="qa-card"
          style={{ "--qc": it.color, "--d": `${i * 30}ms` }}
        >
          <span className="qa-card__icon">{it.icon}</span>
          <span className="qa-card__label">{it.label}</span>
        </button>
      ) : (
        <Link
          key={it.label}
          to={it.to}
          className="qa-card"
          style={{ "--qc": it.color, "--d": `${i * 30}ms` }}
        >
          <span className="qa-card__icon">{it.icon}</span>
          <span className="qa-card__label">{it.label}</span>
        </Link>
      )
    )}
  </div>
);

// ─── Interactive Order Pipeline Bar ──────────────────────────────────────────
export const PipelineBar = ({
  title = "Live Fulfillment Pipeline",
  subtitle = "Click any status below to filter orders instantly",
  segments = [],
  activeKey = "all",
  onSelect,
}) => {
  const total = Math.max(1, segments.reduce((s, d) => s + Number(d.count || 0), 0));
  const computed = segments.map((d) => ({
    ...d,
    pct: Math.round((Number(d.count || 0) / total) * 100),
  }));

  return (
    <div className="dash-card">
      <div className="dash-card__header">
        <div>
          <h2 className="dash-card__title">{title}</h2>
          <p className="dash-card__sub">{subtitle}</p>
        </div>
        {activeKey !== "all" && onSelect && (
          <button type="button" className="dash-refresh-btn" onClick={() => onSelect("all")}>
            Reset Filter ({activeKey})
          </button>
        )}
      </div>
      <div className="dash-pipeline">
        <div className="dash-pipeline__track">
          {computed.map((seg) =>
            Number(seg.count) > 0 ? (
              <div
                key={seg.key}
                className="dash-pipeline__seg"
                style={{ width: `${Math.max(seg.pct, 2)}%`, background: seg.color }}
                title={`${seg.label}: ${fmtNum(seg.count)} (${seg.pct}%)`}
                onClick={() => onSelect?.(seg.key)}
              />
            ) : null
          )}
        </div>
        <div className="dash-pipeline__legend">
          {computed.map((seg) => (
            <button
              key={seg.key}
              type="button"
              className={`dash-pipeline__pill${activeKey === seg.key ? " active" : ""}`}
              style={{ "--pc": seg.color }}
              onClick={() => onSelect?.(seg.key)}
            >
              <span className="dash-pipeline__dot" />
              <span>{seg.label}</span>
              <span className="dash-pipeline__count">{fmtNum(seg.count)}</span>
              <span className="dash-pipeline__pct">{seg.pct}%</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Payment Mix & Pulse Card ────────────────────────────────────────────────
export const PaymentMixCard = ({
  title = "💳 Payment Mix & Store Pulse",
  subtitle = "Prepaid vs Cash on Delivery & key highlights",
  paymentSplit = { codCount: 0, codRevenue: 0, onlineCount: 0, onlineRevenue: 0 },
  channelSplit = null,
  tiles = [],
  actionLink = null,
  loading = false,
}) => {
  const totalPay = Number(paymentSplit.onlineCount || 0) + Number(paymentSplit.codCount || 0);
  const onlinePct = totalPay > 0 ? Math.round((Number(paymentSplit.onlineCount || 0) / totalPay) * 100) : 0;
  const codPct = totalPay > 0 ? 100 - onlinePct : 0;

  const totalChan = channelSplit
    ? Number(channelSplit.goMarketOrders || 0) + Number(channelSplit.standardOrders || 0)
    : 0;
  const gmPct = totalChan > 0 ? Math.round((Number(channelSplit.goMarketOrders || 0) / totalChan) * 100) : 0;
  const stdPct = totalChan > 0 ? 100 - gmPct : 0;

  return (
    <div className="dash-card">
      <div className="dash-card__header">
        <div>
          <h2 className="dash-card__title">{title}</h2>
          <p className="dash-card__sub">{subtitle}</p>
        </div>
        {actionLink && (
          <Link to={actionLink.to} className="dash-refresh-btn">{actionLink.label}</Link>
        )}
      </div>
      <div className="dash-pulse-body">
        <div>
          <div className="dash-pulse-bar-labels">
            <span style={{ color: "#4f46e5" }}>Online / Prepaid ({onlinePct}%)</span>
            <span style={{ color: "#d97706" }}>COD ({codPct}%)</span>
          </div>
          <div className="dash-pulse-bar">
            <div className="dash-pulse-bar__online" style={{ width: `${onlinePct}%` }} />
            <div className="dash-pulse-bar__cod" style={{ width: `${codPct}%` }} />
          </div>
          <div className="dash-pulse-sub">
            <span>{fmtNum(paymentSplit.onlineCount)} orders · {fmtCurrencyCompact(paymentSplit.onlineRevenue)}</span>
            <span>{fmtNum(paymentSplit.codCount)} orders · {fmtCurrencyCompact(paymentSplit.codRevenue)}</span>
          </div>
        </div>

        {channelSplit && (
          <div>
            <div className="dash-pulse-bar-labels">
              <span style={{ color: "#0d9488" }}>Go Market ({gmPct}%)</span>
              <span style={{ color: "#db2777" }}>Standard Store ({stdPct}%)</span>
            </div>
            <div className="dash-channel-bar">
              <div className="dash-channel-bar__gm" style={{ width: `${gmPct}%` }} />
              <div className="dash-channel-bar__std" style={{ width: `${stdPct}%` }} />
            </div>
            <div className="dash-pulse-sub">
              <span>{fmtNum(channelSplit.goMarketOrders)} orders · {fmtCurrencyCompact(channelSplit.goMarketRevenue)}</span>
              <span>{fmtNum(channelSplit.standardOrders)} orders · {fmtCurrencyCompact(channelSplit.standardRevenue)}</span>
            </div>
          </div>
        )}

        {tiles.length > 0 && (
          <div className="dash-pulse-grid">
            {tiles.map((t) => {
              const content = (
                <>
                  <span className="dash-pulse-tile__lbl">{t.label}</span>
                  <span className="dash-pulse-tile__val">{loading ? "…" : t.value}</span>
                  {t.hint && <span className="dash-pulse-tile__hint">{t.hint}</span>}
                </>
              );
              const style = { "--pt": t.color || "#6366f1" };
              return t.to ? (
                <Link key={t.label} to={t.to} className="dash-pulse-tile" style={style}>{content}</Link>
              ) : (
                <div key={t.label} className="dash-pulse-tile" style={style}>{content}</div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Interactive Bar / Area Trend Chart Card ─────────────────────────────────
export const TrendChartCard = ({
  title = "Performance Analytics",
  subtitle = "Interactive trend overview",
  series = [],
  timeframes = null, // [{ key, label }]
  activeTimeframe = null,
  onTimeframeChange = null,
  metrics = [], // [{ key, label, color, colorEnd, isCurrency, axis }]
  modes = null, // [{ key, label, dot, metricKeys }]
  height = 285,
  loading = false,
  emptyText = "No analytics data available yet",
}) => {
  const [chartType, setChartType] = useState("bar");
  const [activeMode, setActiveMode] = useState(modes?.[0]?.key || "all");

  const activeMetricKeys = modes
    ? (modes.find((m) => m.key === activeMode)?.metricKeys || metrics.map((m) => m.key))
    : metrics.map((m) => m.key);
  const visibleMetrics = metrics.filter((m) => activeMetricKeys.includes(m.key));
  const useDualAxis = visibleMetrics.length > 1 && visibleMetrics.some((m) => m.axis === "right");

  const gradId = (prefix, key) => `${prefix}_${key}`;

  return (
    <div className="dash-card">
      <div className="dash-card__header">
        <div>
          <h2 className="dash-card__title">{title}</h2>
          <p className="dash-card__sub">{subtitle}</p>
        </div>
        <div className="dash-chart-controls">
          {timeframes && timeframes.length > 0 && (
            <div className="dash-chart-group">
              {timeframes.map((tf) => (
                <button
                  key={tf.key}
                  type="button"
                  className={`dash-chart-toggle${activeTimeframe === tf.key ? " active" : ""}`}
                  onClick={() => onTimeframeChange?.(tf.key)}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          )}
          {modes && modes.length > 0 && (
            <div className="dash-chart-group">
              {modes.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={`dash-chart-toggle${activeMode === m.key ? " active" : ""}`}
                  onClick={() => setActiveMode(m.key)}
                >
                  {m.dot && <span className="dash-chart-dot" style={{ background: m.dot }} />}
                  {m.label}
                </button>
              ))}
            </div>
          )}
          <div className="dash-chart-group">
            <button
              type="button"
              className={`dash-chart-toggle${chartType === "bar" ? " active" : ""}`}
              onClick={() => setChartType("bar")}
            >
              Bar
            </button>
            <button
              type="button"
              className={`dash-chart-toggle${chartType === "area" ? " active" : ""}`}
              onClick={() => setChartType("area")}
            >
              Area
            </button>
          </div>
        </div>
      </div>
      <div className="dash-chart">
        {series && series.length > 0 ? (
          <ResponsiveContainer width="100%" height={height}>
            {chartType === "bar" ? (
              <BarChart data={series} margin={{ top: 14, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  {visibleMetrics.map((m) => (
                    <linearGradient key={m.key} id={gradId("bg", m.key)} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={m.color} />
                      <stop offset="100%" stopColor={m.colorEnd || m.color} stopOpacity={0.75} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                {useDualAxis && (
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#8b5cf6" }} axisLine={false} tickLine={false} />
                )}
                <Tooltip
                  contentStyle={{ background: "#1e1b4b", border: "none", borderRadius: 6, color: "#fff", fontSize: 12, boxShadow: "0 12px 24px -10px rgba(30,27,75,.5)" }}
                  labelStyle={{ color: "#fbbf24", fontWeight: 700 }}
                  formatter={(val, name) => {
                    const meta = metrics.find((x) => x.key === name || x.label === name);
                    if (meta?.isCurrency) return [fmtCurrencyFull(val), meta.label];
                    return [fmtNum(val), meta?.label || name];
                  }}
                  cursor={{ fill: "rgba(99,102,241,0.06)" }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                {visibleMetrics.map((m) => (
                  <Bar
                    key={m.key}
                    yAxisId={useDualAxis && m.axis === "right" ? "right" : "left"}
                    dataKey={m.key}
                    name={m.label}
                    fill={`url(#${gradId("bg", m.key)})`}
                    radius={[7, 7, 0, 0]}
                    maxBarSize={36}
                    animationDuration={650}
                  />
                ))}
              </BarChart>
            ) : (
              <AreaChart data={series} margin={{ top: 14, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  {visibleMetrics.map((m) => (
                    <linearGradient key={m.key} id={gradId("ag", m.key)} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={m.color} stopOpacity={0.38} />
                      <stop offset="95%" stopColor={m.color} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                {useDualAxis && (
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "#8b5cf6" }} axisLine={false} tickLine={false} />
                )}
                <Tooltip
                  contentStyle={{ background: "#1e1b4b", border: "none", borderRadius: 6, color: "#fff", fontSize: 12, boxShadow: "0 12px 24px -10px rgba(30,27,75,.5)" }}
                  labelStyle={{ color: "#fbbf24", fontWeight: 700 }}
                  formatter={(val, name) => {
                    const meta = metrics.find((x) => x.key === name || x.label === name);
                    if (meta?.isCurrency) return [fmtCurrencyFull(val), meta.label];
                    return [fmtNum(val), meta?.label || name];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                {visibleMetrics.map((m) => (
                  <Area
                    key={m.key}
                    yAxisId={useDualAxis && m.axis === "right" ? "right" : "left"}
                    type="monotone"
                    dataKey={m.key}
                    name={m.label}
                    stroke={m.color}
                    strokeWidth={2.5}
                    fill={`url(#${gradId("ag", m.key)})`}
                    animationDuration={650}
                  />
                ))}
              </AreaChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="dash-empty" style={{ height: 210 }}>
            {loading ? "Loading analytics…" : emptyText}
          </div>
        )}
      </div>
    </div>
  );
};
