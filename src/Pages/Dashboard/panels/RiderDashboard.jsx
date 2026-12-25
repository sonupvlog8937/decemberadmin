import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MyContext } from "../../../App";
import { fetchDataFromApi } from "../../../utils/api";
import {
  fmtNum,
  fmtCurrencyCompact,
  getGreeting,
  useVisibilityPolling,
  IconOrders,
  IconPending,
  IconDelivery,
  IconRevenue,
  IconWallet,
  IconUsers,
  IconArrowRight,
  StatCard,
  SyncToolbar,
  QuickActionsGrid,
  TrendChartCard,
} from "../components/DashboardShared";

const RiderDashboard = () => {
  const context = useContext(MyContext);
  const [stats, setStats] = useState(null);
  const [last7Days, setLast7Days] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [recentDeliveries, setRecentDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastSync, setLastSync] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const greeting = useMemo(() => getGreeting(), []);

  const fetchRiderData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [statsRes, walletRes, deliveriesRes] = await Promise.allSettled([
        fetchDataFromApi("/api/order/rider/stats"),
        fetchDataFromApi("/api/user/wallet/overview"),
        fetchDataFromApi("/api/order/rider/recent-deliveries?limit=15"),
      ]);

      if (statsRes.status === "fulfilled") {
        const sr = statsRes.value;
        setStats(sr?.stats || { totalDelivered: 0, pending: 0, today: 0, todayEarnings: 0, weeklyEarnings: 0, availablePoolCount: 0 });
        setLast7Days(sr?.last7Days || []);
        setActiveOrders(sr?.activeOrders || []);
      }
      if (walletRes.status === "fulfilled") {
        setWallet(walletRes.value?.wallet || { availableBalance: 0 });
      }
      if (deliveriesRes.status === "fulfilled") {
        setRecentDeliveries(deliveriesRes.value?.deliveries || deliveriesRes.value?.data || []);
      }
      setLastSync(new Date());
    } catch (err) {
      console.error("Rider dashboard fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRiderData(false);
  }, [fetchRiderData]);

  useVisibilityPolling(() => fetchRiderData(true), 45000, autoRefresh);

  const filteredDeliveries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return recentDeliveries;
    return recentDeliveries.filter((d) => String(d.orderId || d._id || "").toLowerCase().includes(q));
  }, [recentDeliveries, searchQuery]);

  const s = stats || {};
  const quickItems = [
    { label: "Available Orders", icon: <IconOrders />, to: "/orders", color: "#0ea5e9" },
    { label: "Earnings & Wallet", icon: <IconWallet />, to: "/wallet/transactions", color: "#10b981" },
    { label: "My Profile", icon: <IconUsers />, to: "/profile", color: "#8b5cf6" },
  ];

  return (
    <div className="rider-wrap dx">
      {/* Hero */}
      <div className="rider-hero">
        <div className="dash-hero__dots" />
        <div className="rider-hero__grid">
          <div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
              <span className="dash-hero__eyebrow" style={{ margin: 0 }}>🚴 Delivery Partner Hub</span>
              {s.marketName && (
                <span className="rider-pool-pill">📍 {s.marketName}{s.marketCity ? `, ${s.marketCity}` : ""}</span>
              )}
            </div>
            <h1 className="rider-hero__name">{greeting}, {context?.userData?.name?.split(" ")[0] || "Rider"} 👋</h1>
            <p className="rider-hero__sub">
              Track your active pickups, daily deliveries, 7-day earnings, and wallet balance in real time.
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span className="sdb-hero__live">
                <span className="sdb-dot" style={{ background: s.isAvailable !== false ? "#86efac" : "#fda4af" }} />
                {s.isAvailable !== false ? "Online · Ready for Deliveries" : "Offline"}
              </span>
              <Link to="/orders" className="rider-pool-pill">
                🔥 {fmtNum(s.availablePoolCount || 0)} Orders Waiting →
              </Link>
            </div>
          </div>

          <div className="dash-hero__pills-row">
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Today&apos;s Earnings</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtCurrencyCompact(s.todayEarnings)}</p>
            </div>
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Active Pickups</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtNum(s.pending)}</p>
            </div>
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Wallet Balance</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtCurrencyCompact(wallet?.availableBalance ?? s.availableBalance)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <p className="dash-section-lbl">Quick Actions</p>
      <QuickActionsGrid items={quickItems} />

      <SyncToolbar
        statusText="Live delivery assignments & earnings"
        lastSync={lastSync}
        refreshing={refreshing || loading}
        onRefresh={() => fetchRiderData(true)}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
      />

      {/* 6 KPI Cards */}
      <p className="dash-section-lbl">Performance Overview</p>
      <div className="stats-grid">
        <StatCard icon={<IconDelivery />} label="Total Deliveries" value={fmtNum(s.totalDelivered)} accent="#10b981" subLabel="All time completed" delay={0} loading={loading} />
        <StatCard icon={<IconPending />} label="Active Pickups" value={fmtNum(s.pending)} accent="#f59e0b"
          badge={s.pending > 0 ? "In progress" : "Idle"} badgeTone={s.pending > 0 ? "amber" : "emerald"}
          subLabel="Assigned & confirmed" delay={40} loading={loading} to="/orders" />
        <StatCard icon={<IconOrders />} label="Delivered Today" value={fmtNum(s.today)} accent="#0ea5e9"
          badge={`${fmtCurrencyCompact(s.todayEarnings)}`} badgeTone="sky" delay={80} loading={loading} />
        <StatCard icon={<IconRevenue />} label="Today's Earnings" value={fmtCurrencyCompact(s.todayEarnings)} accent="#14b8a6"
          subLabel="Credited per order" delay={120} loading={loading} to="/wallet/transactions" />
        <StatCard icon={<IconRevenue />} label="7-Day Earnings" value={fmtCurrencyCompact(s.weeklyEarnings)} accent="#8b5cf6"
          subLabel="Last 7 days total" delay={160} loading={loading} />
        <StatCard icon={<IconWallet />} label="Wallet Balance" value={fmtCurrencyCompact(wallet?.availableBalance ?? s.availableBalance)} accent="#ec4899"
          subLabel="Available for payout" delay={200} loading={loading} to="/wallet/transactions" />
      </div>

      {/* 7-Day Earnings & Deliveries Chart */}
      <p className="dash-section-lbl">Last 7 Days Performance</p>
      <TrendChartCard
        title="Earnings &amp; Deliveries"
        subtitle="Daily completed orders and delivery earnings"
        series={last7Days}
        metrics={[
          { key: "Earnings", label: "Earnings (₹)", color: "#10b981", colorEnd: "#6ee7b7", isCurrency: true, axis: "left" },
          { key: "Deliveries", label: "Deliveries", color: "#0ea5e9", colorEnd: "#7dd3fc", isCurrency: false, axis: "right" },
        ]}
        modes={[
          { key: "both", label: "Both", dot: "linear-gradient(135deg,#10b981,#0ea5e9)", metricKeys: ["Earnings", "Deliveries"] },
          { key: "earn", label: "Earnings", dot: "#10b981", metricKeys: ["Earnings"] },
          { key: "del", label: "Deliveries", dot: "#0ea5e9", metricKeys: ["Deliveries"] },
        ]}
        height={260}
        loading={loading}
      />

      {/* 2-Column Operations */}
      <p className="dash-section-lbl">Delivery Operations</p>
      <div className="dash-insights-grid">
        {/* Active Pickups */}
        <div className="dash-card">
          <div className="dash-card__header">
            <div>
              <h2 className="dash-card__title">🚀 Active Pickups ({activeOrders.length})</h2>
              <p className="dash-card__sub">Orders currently assigned to you</p>
            </div>
            <Link to="/orders" className="rev-viewall-btn">Open Orders <IconArrowRight /></Link>
          </div>
          <div className="dash-alerts-list">
            {loading ? (
              [1, 2, 3].map((i) => <div key={i} className="rider-skeleton" style={{ height: 58, borderRadius: 6 }} />)
            ) : activeOrders.length === 0 ? (
              <div className="dash-empty" style={{ padding: "24px 12px" }}>
                No active pickups right now. Check <strong>Available Orders</strong> to claim new deliveries!
              </div>
            ) : (
              activeOrders.map((o) => (
                <div key={o._id} className="rider-active-card">
                  <div style={{ minWidth: 0 }}>
                    <div className="rider-delivery-id">Order #{String(o._id).slice(-8)}</div>
                    <div className="rider-delivery-date">
                      {o.userId?.name || "Customer"} · {o.delivery_address?.mobile || o.userId?.mobile || "—"}
                    </div>
                    <div className="rider-delivery-date">
                      {[o.delivery_address?.address_line1, o.delivery_address?.city, o.delivery_address?.pincode].filter(Boolean).join(", ") || "Address pending"}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontWeight: 800, color: "#0d9488", fontSize: 13 }}>
                      ₹{fmtNum(o.totalAmt || 0)}
                    </div>
                    <span className="stat-card__badge stat-card__badge--amber" style={{ marginTop: 4 }}>
                      {o.deliveryAssignment?.status || "assigned"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Completed Deliveries */}
        <div className="dash-card">
          <div className="dash-card__header">
            <div>
              <h2 className="dash-card__title">✅ Recent Completed Deliveries</h2>
              <p className="dash-card__sub">{recentDeliveries.length} recent trips</p>
            </div>
            <div className="va-search" style={{ minWidth: 150 }}>
              <span className="va-search-icon">🔍</span>
              <input
                type="text"
                className="va-search-input"
                placeholder="Order ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="dash-alerts-list">
            {loading ? (
              [1, 2, 3].map((i) => <div key={i} className="rider-skeleton" style={{ height: 50, borderRadius: 6 }} />)
            ) : filteredDeliveries.length === 0 ? (
              <div className="dash-empty" style={{ padding: "24px 12px" }}>
                {searchQuery ? "No matching deliveries" : "No completed deliveries yet"}
              </div>
            ) : (
              filteredDeliveries.map((d, i) => (
                <div key={d.orderId || i} className="rider-delivery-item" style={{ "--i": i, margin: 0 }}>
                  <div>
                    <div className="rider-delivery-id">Order #{String(d.orderId || d._id || "").slice(-8)}</div>
                    <div className="rider-delivery-date">
                      {d.deliveredAt ? new Date(d.deliveredAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Recently"}
                    </div>
                  </div>
                  <div className="rider-delivery-amount">+₹{Number(d.riderEarning || 20).toFixed(0)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiderDashboard;
