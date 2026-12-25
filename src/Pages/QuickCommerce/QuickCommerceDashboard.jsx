import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBoxOpen,
  FaClipboardList,
  FaWallet,
  FaSlidersH,
  FaExclamationTriangle,
  FaChevronRight,
  FaPowerOff,
} from "react-icons/fa";
import { MyContext } from "../../App";
import { editData, fetchDataFromApi, patchData } from "../../utils/api";
import "../Dashboard/dashboard-theme.css";
import {
  ORDER_STATUS_OPTIONS,
  fmtNum,
  fmtCurrencyCompact,
  fmtCurrencyFull,
  getGreeting,
  useVisibilityPolling,
  IconOrders,
  IconPending,
  IconConfirm,
  IconDelivery,
  IconRevenue,
  IconWallet,
  IconBox,
  IconCancel,
  IconRefresh,
  StatCard,
  StatusSelect,
  SyncToolbar,
  PipelineBar,
  PaymentMixCard,
  TrendChartCard,
} from "../Dashboard/components/DashboardShared";

const initials = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

// Theme configuration for all 12 Go Market seller types
const THEMES = {
  GROCERY_SELLER:          { primary: "#059669", gradient: "linear-gradient(120deg, #059669 0%, #10b981 35%, #14b8a6 65%, #0ea5e9 100%)", tag: "Quick Grocery", icon: "🛒" },
  RESTAURANT_SELLER:       { primary: "#ea580c", gradient: "linear-gradient(120deg, #ef4444 0%, #f97316 40%, #f59e0b 70%, #ec4899 100%)", tag: "Quick Restaurant", icon: "🍽️" },
  FASHION_SELLER:          { primary: "#ec4899", gradient: "linear-gradient(120deg, #ec4899 0%, #d946ef 40%, #8b5cf6 70%, #f43f5e 100%)", tag: "Fashion Store", icon: "👕" },
  ELECTRONICS_SELLER:      { primary: "#3b82f6", gradient: "linear-gradient(120deg, #2563eb 0%, #3b82f6 35%, #6366f1 68%, #06b6d4 100%)", tag: "Electronics Store", icon: "📱" },
  MEDICAL_SELLER:          { primary: "#ef4444", gradient: "linear-gradient(120deg, #ef4444 0%, #f43f5e 38%, #ec4899 70%, #f97316 100%)", tag: "Medical Store", icon: "💊" },
  BEAUTY_SELLER:           { primary: "#d946ef", gradient: "linear-gradient(120deg, #d946ef 0%, #c026d3 35%, #ec4899 68%, #8b5cf6 100%)", tag: "Beauty Store", icon: "💄" },
  HOME_KITCHEN_SELLER:     { primary: "#f59e0b", gradient: "linear-gradient(120deg, #f59e0b 0%, #f97316 38%, #ef4444 70%, #ec4899 100%)", tag: "Home & Kitchen", icon: "🏠" },
  GIFTS_TOYS_SELLER:       { primary: "#f472b6", gradient: "linear-gradient(120deg, #f472b6 0%, #ec4899 38%, #a855f7 70%, #6366f1 100%)", tag: "Gifts & Toys", icon: "🎁" },
  BOOKS_STATIONERY_SELLER: { primary: "#8b5cf6", gradient: "linear-gradient(120deg, #8b5cf6 0%, #6366f1 38%, #0ea5e9 70%, #14b8a6 100%)", tag: "Books & Stationery", icon: "📚" },
  JEWELLERY_SELLER:        { primary: "#f59e0b", gradient: "linear-gradient(120deg, #fbbf24 0%, #f59e0b 35%, #f97316 68%, #ec4899 100%)", tag: "Jewellery Store", icon: "💎" },
  HARDWARE_SELLER:         { primary: "#6366f1", gradient: "linear-gradient(120deg, #475569 0%, #6366f1 40%, #0ea5e9 72%, #14b8a6 100%)", tag: "Hardware Store", icon: "🔧" },
  AUTOMOBILE_SELLER:       { primary: "#14b8a6", gradient: "linear-gradient(120deg, #0d9488 0%, #14b8a6 35%, #0ea5e9 68%, #6366f1 100%)", tag: "Automobile Store", icon: "🚗" },
};

const QuickCommerceDashboard = () => {
  const context = useContext(MyContext);
  const role = context?.userData?.role;
  const theme = THEMES[role] || THEMES.GROCERY_SELLER;
  const isRestaurant = role === "RESTAURANT_SELLER";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [togglingOpen, setTogglingOpen] = useState(false);
  const [actionItemId, setActionItemId] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [orderFilter, setOrderFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");

  const ordersRef = useRef(null);
  const greeting = useMemo(() => getGreeting(), []);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetchDataFromApi("/api/user/seller/quick-commerce/dashboard");
      if (res?.success || res?.error === false) {
        setData(res);
        setError(false);
        setLastUpdated(new Date());
      } else if (!silent) {
        setError(true);
      }
    } catch {
      if (!silent) setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  useVisibilityPolling(() => load(true), 45000, autoRefresh);

  const outlet = data?.outlet;
  const stats = data?.orderStats || {};
  const catalog = data?.catalog || {};
  const alertItems = data?.alertItems || [];
  const wallet = data?.wallet || {};
  const commissionRate = data?.commissionRate ?? 20;
  const recentOrders = data?.recentOrders || [];

  const displayDeliveryMinutes = outlet?.deliveryMinutes ?? (isRestaurant ? 25 : 15);
  const isOpen = outlet?.isOpen !== false;

  const handleToggleOpen = async () => {
    if (togglingOpen || !outlet) return;
    const nextOpen = !isOpen;
    setTogglingOpen(true);
    setData((prev) => (prev ? { ...prev, outlet: { ...prev.outlet, isOpen: nextOpen } } : prev));
    try {
      const res = await editData("/api/user/seller/quick-commerce/outlet", { isOpen: nextOpen });
      const body = res?.data || res;
      if (body?.success || body?.error === false) {
        context?.alertBox?.("success", body?.message || (nextOpen ? "Store is now LIVE!" : "Store paused"));
      } else {
        setData((prev) => (prev ? { ...prev, outlet: { ...prev.outlet, isOpen: !nextOpen } } : prev));
        context?.alertBox?.("error", body?.message || "Failed to update store status");
      }
    } catch {
      setData((prev) => (prev ? { ...prev, outlet: { ...prev.outlet, isOpen: !nextOpen } } : prev));
      context?.alertBox?.("error", "Network error updating store status");
    } finally {
      setTogglingOpen(false);
    }
  };

  const handleQuickRestock = async (item) => {
    setActionItemId(item._id);
    try {
      if (isRestaurant) {
        const res = await patchData(`/api/product/seller/item-availability/${item._id}`, { isAvailable: true });
        const body = res?.data || res;
        if (body?.success || body?.error === false) {
          context?.alertBox?.("success", `${item.name} marked available`);
          load(true);
        } else {
          context?.alertBox?.("error", body?.message || "Failed to update item");
        }
      } else {
        const newStock = Number(item.stock || 0) + 10;
        const res = await patchData(`/api/product/seller/grocery-stock/${item._id}`, { stock: newStock });
        const body = res?.data || res;
        if (body?.success || body?.error === false) {
          context?.alertBox?.("success", `${item.name} restocked to ${newStock}`);
          load(true);
        } else {
          context?.alertBox?.("error", body?.message || "Failed to restock item");
        }
      }
    } catch {
      context?.alertBox?.("error", "Network error updating inventory");
    } finally {
      setActionItemId(null);
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    const prevOrders = recentOrders;
    setData((prev) =>
      prev
        ? { ...prev, recentOrders: (prev.recentOrders || []).map((o) => (o._id === orderId ? { ...o, order_status: newStatus } : o)) }
        : prev
    );
    try {
      const res = await editData(`/api/order/order-status/${orderId}`, { id: orderId, order_status: newStatus });
      if (res?.data?.success || res?.data?.error === false) {
        context?.alertBox?.("success", `Order updated to ${newStatus}`);
        load(true);
      } else {
        setData((prev) => (prev ? { ...prev, recentOrders: prevOrders } : prev));
        context?.alertBox?.("error", res?.data?.message || "Failed to update status");
      }
    } catch {
      setData((prev) => (prev ? { ...prev, recentOrders: prevOrders } : prev));
      context?.alertBox?.("error", "Network error updating order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleJump = (status) => {
    setOrderFilter(status);
    setTimeout(() => ordersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return recentOrders.filter((o) => {
      const statusOk = orderFilter === "all" || (o.order_status || "").toLowerCase() === orderFilter;
      const searchOk = !q ||
        String(o._id || "").toLowerCase().includes(q) ||
        String(o.customerName || "").toLowerCase().includes(q) ||
        String(o.customerPhone || "").toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [recentOrders, orderFilter, orderSearch]);

  const quickActions = [
    { to: "/seller/store-ops", label: isRestaurant ? "Kitchen controls" : "Store controls", sub: "Open / pause · delivery SLA", icon: <FaSlidersH size={15} />, color: "#6366f1" },
    { to: "/products", label: isRestaurant ? "Manage menu" : "Manage inventory", sub: `${catalog.totalItems || 0} items live`, icon: <FaBoxOpen size={15} />, color: "#0ea5e9" },
    { to: "/orders", label: "Live orders", sub: `${stats.activeOrders || 0} need attention`, highlight: (stats.pendingOrders || 0) > 0, icon: <FaClipboardList size={15} />, color: "#f59e0b" },
    { to: "/wallet/transactions", label: "Earnings & wallet", sub: `Commission ${commissionRate}%`, icon: <FaWallet size={15} />, color: "#10b981" },
  ];

  const pipelineSegments = [
    { key: "pending",   label: "New",              count: stats.pendingOrders || 0,   color: "#f59e0b" },
    { key: "confirmed", label: isRestaurant ? "Preparing" : "Packed", count: stats.preparingOrders || 0, color: "#0ea5e9" },
    { key: "shipped",   label: "Out for delivery", count: stats.outForDelivery || 0,  color: "#8b5cf6" },
    { key: "delivered", label: "Delivered",        count: stats.deliveredOrders || 0, color: "#10b981" },
    { key: "cancelled", label: "Cancelled",        count: stats.cancelledOrders || 0, color: "#f43f5e" },
  ];

  return (
    <div className="qc-wrap dx" style={{ "--accent": theme.primary, "--hg": theme.gradient }}>
      {/* Hero with 1-Click Open/Pause Toggle */}
      <div className="qc-hero">
        <div className="qc-hero__grid">
          <div>
            <p className="qc-tag">{theme.icon} {theme.tag} · Go Market</p>
            <h1 className="qc-title">{greeting}, {context?.userData?.name?.split(" ")[0] || "Partner"} 👋</h1>
            <p className="qc-sub">
              {outlet?.name
                ? `${outlet.name} — live orders, inventory alerts, analytics & wallet.`
                : "Your quick-commerce partner command center"}
            </p>
            <button
              type="button"
              className="qc-live-toggle"
              data-open={isOpen}
              disabled={loading || togglingOpen || !outlet}
              onClick={handleToggleOpen}
            >
              <span className="qc-dot" data-open={isOpen} />
              <FaPowerOff size={11} />
              {loading
                ? "Syncing status…"
                : togglingOpen
                  ? "Updating…"
                  : isOpen
                    ? `${isRestaurant ? "Kitchen" : "Store"} OPEN · Tap to Pause`
                    : `${isRestaurant ? "Kitchen" : "Store"} PAUSED · Tap to Open`}
            </button>
          </div>
          <div className="qc-hero-pills">
            <div className="qc-pill">
              <div className="qc-pill-lbl">Delivery promise</div>
              <div className="qc-pill-val">{displayDeliveryMinutes} min</div>
            </div>
            <div className="qc-pill">
              <div className="qc-pill-lbl">Min order</div>
              <div className="qc-pill-val">{fmtCurrencyFull(outlet?.minOrderValue)}</div>
            </div>
            {isRestaurant && (
              <div className="qc-pill">
                <div className="qc-pill-lbl">Avg prep</div>
                <div className="qc-pill-val">{outlet?.avgPrepMinutes ?? 25} min</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && !data ? (
        <div className="qc-error-card">
          <FaExclamationTriangle size={20} color="#f43f5e" />
          <div>
            <div className="qc-error-title">Could not load your dashboard</div>
            <div className="qc-error-sub">Check your connection and try again.</div>
          </div>
          <button type="button" className="qc-retry" onClick={() => load(false)}>Retry</button>
        </div>
      ) : (
        <>
          <SyncToolbar
            statusText="Live Go Market telemetry"
            lastSync={lastUpdated}
            refreshing={refreshing || loading}
            onRefresh={() => load(true)}
            autoRefresh={autoRefresh}
            onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
          />

          {/* 8 Multi-Colorful KPI Cards */}
          <p className="dash-section-lbl">At a Glance</p>
          <div className="stats-grid">
            <StatCard icon={<IconOrders />} label="Today's Orders" value={fmtNum(stats.todayOrders)} accent="#6366f1"
              badge={`+${fmtNum(stats.deliveredToday)} done`} badgeTone="emerald" delay={0} loading={loading} />
            <StatCard icon={<IconRevenue />} label="Today's Revenue" value={fmtCurrencyCompact(stats.todayRevenue)} accent="#10b981"
              subLabel={`Gross ${fmtCurrencyCompact(stats.todayGross)}`} delay={35} loading={loading} />
            <StatCard icon={<IconPending />} label="New Orders" value={fmtNum(stats.pendingOrders)} accent="#f59e0b"
              badge={stats.pendingOrders > 0 ? "Action needed" : "Clear"} badgeTone={stats.pendingOrders > 0 ? "amber" : "emerald"}
              delay={70} loading={loading} onClick={() => handleJump("pending")} />
            <StatCard icon={<IconConfirm />} label={isRestaurant ? "Preparing" : "Packed"} value={fmtNum(stats.preparingOrders)} accent="#0ea5e9"
              delay={105} loading={loading} onClick={() => handleJump("confirmed")} />
            <StatCard icon={<IconDelivery />} label="Out for Delivery" value={fmtNum(stats.outForDelivery)} accent="#8b5cf6"
              delay={140} loading={loading} onClick={() => handleJump("shipped")} />
            {isRestaurant ? (
              <StatCard icon={<IconCancel />} label="Unavailable Dishes" value={fmtNum(catalog.unavailable)} accent="#f43f5e"
                badge={catalog.unavailable > 0 ? "Restock" : "All live"} badgeTone={catalog.unavailable > 0 ? "rose" : "emerald"}
                delay={175} loading={loading} to="/products" />
            ) : (
              <StatCard icon={<IconBox />} label="Low / Out Stock" value={fmtNum((catalog.lowStock || 0) + (catalog.outOfStock || 0))} accent="#f43f5e"
                subLabel={`${catalog.lowStock || 0} low · ${catalog.outOfStock || 0} out`}
                badge={(catalog.outOfStock || 0) > 0 ? "Restock" : "OK"} badgeTone={(catalog.outOfStock || 0) > 0 ? "rose" : "emerald"}
                delay={175} loading={loading} to="/products" />
            )}
            <StatCard icon={<IconBox />} label={isRestaurant ? "Menu Items" : "Total Products"} value={fmtNum(catalog.totalItems)} accent="#14b8a6"
              subLabel={`Rate ${stats.deliveryRate || 0}%`} delay={210} loading={loading} to="/products" />
            <StatCard icon={<IconWallet />} label="Wallet Balance" value={fmtCurrencyCompact(wallet.availableBalance)} accent="#ec4899"
              subLabel={`Commission ${commissionRate}%`} delay={245} loading={loading} to="/wallet/transactions" />
          </div>

          {/* Quick Actions */}
          <p className="dash-section-lbl">Quick Actions</p>
          <div className="qc-actions">
            {quickActions.map((a, i) => (
              <Link key={a.to} to={a.to} className={`qc-action${a.highlight ? " highlight" : ""}`}
                style={{ "--ac": a.color, "--delay": `${i * 45}ms` }}>
                <span className="qc-action-icon">{a.icon}</span>
                <span>
                  <div className="qc-action-title">{a.label}</div>
                  <div className="qc-action-sub">{a.sub}</div>
                </span>
              </Link>
            ))}
          </div>

          {/* Pipeline */}
          <p className="dash-section-lbl">Live Order Pipeline</p>
          <PipelineBar segments={pipelineSegments} activeKey={orderFilter} onSelect={handleJump} />

          {/* 2-Column Analytics + Alerts */}
          <p className="dash-section-lbl">Trends &amp; Inventory Health</p>
          <div className="dash-insights-grid">
            <TrendChartCard
              title="Last 7 Days Sales &amp; Orders"
              subtitle="Daily revenue &amp; order volume"
              series={data?.last7Days || []}
              metrics={[
                { key: "TotalSales", label: "Sales (₹)", color: theme.primary, colorEnd: "#a5b4fc", isCurrency: true, axis: "left" },
                { key: "OrderCount", label: "Orders", color: "#0ea5e9", colorEnd: "#7dd3fc", isCurrency: false, axis: "right" },
              ]}
              modes={[
                { key: "both", label: "Both", dot: theme.gradient, metricKeys: ["TotalSales", "OrderCount"] },
                { key: "sales", label: "Sales", dot: theme.primary, metricKeys: ["TotalSales"] },
                { key: "orders", label: "Orders", dot: "#0ea5e9", metricKeys: ["OrderCount"] },
              ]}
              height={250}
              loading={loading}
            />

            <PaymentMixCard
              title="💳 Payment Mix &amp; Earnings"
              subtitle="Prepaid vs COD &amp; role commission"
              paymentSplit={data?.paymentSplit}
              actionLink={{ to: "/wallet/transactions", label: "Wallet" }}
              loading={loading}
              tiles={[
                { label: "Delivered Revenue", value: fmtCurrencyCompact(stats.deliveredRevenue), color: "#10b981" },
                { label: "Avg Order Value", value: fmtCurrencyFull(stats.avgOrderValue), color: "#6366f1" },
                { label: "Commission Paid", value: fmtCurrencyCompact(wallet.totalCommissionPaid), color: "#8b5cf6" },
                { label: "Commission Rate", value: `${commissionRate}%`, hint: "Admin configured", color: "#ec4899" },
              ]}
            />
          </div>

          {/* 1-Click Restock / Availability Alerts */}
          {alertItems.length > 0 && (
            <>
              <p className="dash-section-lbl">{isRestaurant ? "Unavailable Menu Items" : "Low Stock & Out-of-Stock Items"}</p>
              <div className="dash-card">
                <div className="dash-card__header">
                  <div>
                    <h2 className="dash-card__title">
                      {isRestaurant ? "🍽️ Turn Dishes Back On" : "⚠️ Quick Restock (+10 Qty)"}
                    </h2>
                    <p className="dash-card__sub">Instant 1-click inventory updates without leaving the dashboard</p>
                  </div>
                  <Link to="/products" className="rev-viewall-btn">Open Catalog <IconRefresh /></Link>
                </div>
                <div className="dash-alerts-list">
                  {alertItems.map((item) => (
                    <div key={item._id} className="qc-alert-row">
                      {item.image && <img src={item.image} alt={item.name} onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                      <div className="dash-alert-row__meta">
                        <div className="dash-alert-row__name">{item.name}</div>
                        <div className="dash-alert-row__sub">
                          ₹{fmtNum(item.price || 0)} · {isRestaurant ? "Currently unavailable" : `${item.stock} in stock`}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="qc-restock-btn"
                        disabled={actionItemId === item._id}
                        onClick={() => handleQuickRestock(item)}
                      >
                        {actionItemId === item._id ? "Updating…" : isRestaurant ? "Mark Available" : "+10 Restock"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Live Orders Panel with Inline Status Update */}
          <p className="dash-section-lbl" ref={ordersRef}>Recent Live Orders</p>
          <div className="qc-panel">
            <div className="qc-panel-head" style={{ flexWrap: "wrap", gap: 10 }}>
              <span className="qc-panel-title">Recent Live Orders ({filteredOrders.length})</span>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <div className="va-search" style={{ minWidth: 180 }}>
                  <span className="va-search-icon">🔍</span>
                  <input
                    type="text"
                    className="va-search-input"
                    placeholder="Order ID, customer..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                </div>
                <Link to="/orders" className="qc-panel-link">View all <FaChevronRight size={10} /></Link>
              </div>
            </div>

            <div className="dash-status-chips">
              {["all", ...ORDER_STATUS_OPTIONS].map((st) => (
                <button key={st} type="button" className={`dash-chip${orderFilter === st ? " active" : ""}`}
                  onClick={() => setOrderFilter(st)}>
                  {st === "all" ? "All" : st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>

            {loading ? (
              <div style={{ padding: 14 }}><div className="qc-skel" style={{ height: 80 }} /></div>
            ) : filteredOrders.length === 0 ? (
              <div className="qc-empty">
                <div className="qc-empty-icon">📦</div>
                No orders matching this filter yet.
              </div>
            ) : (
              filteredOrders.map((o, i) => (
                <div key={o._id} className="qc-order" style={{ "--i": i, flexWrap: "wrap", gap: 10 }}>
                  <div className="qc-order-left">
                    <span className="qc-order-avatar">{initials(o.customerName)}</span>
                    <div>
                      <div className="qc-order-id">
                        #{String(o._id).slice(-8)} · {o.itemCount || 1} item{(o.itemCount || 1) > 1 ? "s" : ""}
                      </div>
                      <div className="qc-order-meta">
                        {o.customerName} · {o.customerPhone || "—"} · {o.paymentId ? "Online" : "COD"}
                      </div>
                      <div className="qc-order-meta">{o.address || "Delivery address"}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="qc-order-amt">{fmtCurrencyFull(o.totalAmt)}</div>
                    <StatusSelect
                      orderId={o._id}
                      value={o.order_status}
                      disabled={updatingOrderId === o._id}
                      onChange={handleOrderStatusChange}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default QuickCommerceDashboard;
