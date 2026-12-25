import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaAngleDown, FaAngleUp } from "react-icons/fa6";
import { MyContext } from "../../../App";
import { fetchDataFromApi, editData } from "../../../utils/api";
import {
  ORDER_STATUS_OPTIONS,
  fmtNum,
  fmtCurrencyCompact,
  fmtCurrencyFull,
  getGreeting,
  exportOrdersCsv,
  useVisibilityPolling,
  IconOrders,
  IconPending,
  IconConfirm,
  IconDelivery,
  IconCancel,
  IconRevenue,
  IconUsers,
  IconTag,
  IconRefresh,
  StatCard,
  StatusSelect,
  SyncToolbar,
  QuickActionsGrid,
  PipelineBar,
  PaymentMixCard,
  TrendChartCard,
} from "../components/DashboardShared";

const ViceAdminDashboard = () => {
  const context = useContext(MyContext);
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [lastSync, setLastSync] = useState(null);
  const [timeframe, setTimeframe] = useState("7d");
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const ordersRef = useRef(null);
  const greeting = useMemo(() => getGreeting(), []);

  const fetchDashboardData = useCallback(async (silent = false, force = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const res = await fetchDataFromApi(`/api/order/admin/dashboard-summary${force ? "?force=true" : ""}`);
      if (res?.success && res?.kpis) {
        setSummary(res);
        setRecentOrders(res.recentOrders || []);
        setLastSync(new Date());
        return;
      }

      const [countRes, recentRes] = await Promise.all([
        fetchDataFromApi("/api/order/count"),
        fetchDataFromApi("/api/order/order-list?page=1&limit=20"),
      ]);
      const sample = recentRes?.data || [];
      const deliveredOrders = sample.filter((o) => o.order_status?.toLowerCase() === "delivered").length;
      const deliveredRev = sample
        .filter((o) => o.order_status?.toLowerCase() === "delivered")
        .reduce((s, o) => s + (Number(o.totalAmt) || 0), 0);
      setSummary({
        kpis: {
          totalOrders: countRes?.count ?? sample.length,
          pendingOrders: sample.filter((o) => o.order_status?.toLowerCase() === "pending").length,
          confirmedOrders: sample.filter((o) => o.order_status?.toLowerCase() === "confirmed").length,
          shippedOrders: sample.filter((o) => o.order_status?.toLowerCase() === "shipped").length,
          deliveredOrders,
          cancelledOrders: sample.filter((o) => o.order_status?.toLowerCase() === "cancelled").length,
          deliveredRevenue: deliveredRev,
          totalRevenue: deliveredRev,
          todayOrders: 0,
          todayRevenue: 0,
          avgOrderValue: deliveredOrders > 0 ? Math.round(deliveredRev / deliveredOrders) : 0,
          deliveryRate: sample.length > 0 ? Number(((deliveredOrders / sample.length) * 100).toFixed(1)) : 0,
          totalUsers: 0,
          totalRiders: 0,
        },
        paymentSplit: { codCount: 0, codRevenue: 0, onlineCount: 0, onlineRevenue: 0 },
        last7Days: [],
        monthlySeries: [],
      });
      setRecentOrders(sample);
      setLastSync(new Date());
    } catch (err) {
      console.error("Vice Admin dashboard fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useVisibilityPolling(() => fetchDashboardData(true, false), 60000, autoRefresh);

  const handleStatusChange = async (orderId, newStatus) => {
    if (!orderId || !newStatus) return;
    setUpdatingOrderId(orderId);
    const prev = recentOrders;
    setRecentOrders((curr) => curr.map((o) => (o._id === orderId ? { ...o, order_status: newStatus } : o)));
    try {
      const res = await editData(`/api/order/order-status/${orderId}`, { id: orderId, order_status: newStatus });
      if (res?.data?.success || res?.data?.error === false) {
        context?.alertBox?.("success", `Order updated to ${newStatus}`);
        fetchDashboardData(true, true);
      } else {
        setRecentOrders(prev);
        context?.alertBox?.("error", res?.data?.message || "Failed to update order status");
      }
    } catch {
      setRecentOrders(prev);
      context?.alertBox?.("error", "Network error updating status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleJump = (status) => {
    setFilterStatus(status);
    setTimeout(() => ordersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const k = summary?.kpis || {};
  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recentOrders.filter((order) => {
      const matchesStatus = filterStatus === "all" || order.order_status?.toLowerCase() === filterStatus;
      const matchesSearch = !q ||
        order._id?.toLowerCase().includes(q) ||
        order.userId?.name?.toLowerCase().includes(q) ||
        order.userId?.email?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [recentOrders, filterStatus, searchQuery]);

  const quickActions = [
    { label: "All Orders", icon: <IconOrders />, to: "/orders", color: "#0ea5e9" },
    { label: "Pending", icon: <IconPending />, onClick: () => handleJump("pending"), color: "#10b981" },
    { label: "Users Info", icon: <IconUsers />, to: "/users", color: "#8b5cf6" },
    { label: "Export CSV", icon: <IconTag />, onClick: () => {
        if (!exportOrdersCsv(filteredOrders, "vice_admin_orders")) {
          context?.alertBox?.("error", "No orders to export");
        }
      }, color: "#f59e0b" },
    { label: "My Profile", icon: <IconConfirm />, to: "/profile", color: "#ec4899" },
  ];

  const pipelineSegments = [
    { key: "pending",   label: "Pending",   count: k.pendingOrders || 0,   color: "#f59e0b" },
    { key: "confirmed", label: "Confirmed", count: k.confirmedOrders || 0, color: "#0ea5e9" },
    { key: "shipped",   label: "Shipped",   count: k.shippedOrders || 0,   color: "#8b5cf6" },
    { key: "delivered", label: "Delivered", count: k.deliveredOrders || 0, color: "#10b981" },
    { key: "cancelled", label: "Cancelled", count: k.cancelledOrders || 0, color: "#f43f5e" },
  ];

  const activeSeries = timeframe === "7d" ? (summary?.last7Days || []) : (summary?.monthlySeries || []);

  return (
    <div className="va-container dx">
      {/* Hero */}
      <div className="va-hero">
        <div className="dash-hero__dots" />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div className="va-hero-content">
            <div className="va-hero-badge">👔 Vice Admin Operations Hub</div>
            <h1 className="va-hero-title">{greeting}, {context?.userData?.name?.split(" ")[0] || "Vice Admin"} 👋</h1>
            <p className="va-hero-subtitle">
              Track orders, manage statuses inline, and monitor real-time fulfillment performance.
            </p>
            <div className="va-hero-actions">
              <Link to="/orders" className="va-hero-btn va-hero-btn-primary">🛍️ View All Orders</Link>
              <button className="va-hero-btn va-hero-btn-secondary" onClick={() => fetchDashboardData(true, true)} disabled={refreshing}>
                <IconRefresh spin={refreshing} /> {refreshing ? "Syncing..." : "Refresh Data"}
              </button>
            </div>
          </div>
          <div className="dash-hero__pills-row">
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Today&apos;s Orders</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtNum(k.todayOrders)}</p>
            </div>
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Today&apos;s Revenue</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtCurrencyCompact(k.todayRevenue)}</p>
            </div>
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Delivery Rate</p>
              <p className="dash-hero__pill-val">{loading ? "…" : `${k.deliveryRate || 0}%`}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <p className="dash-section-lbl">Quick Access</p>
      <QuickActionsGrid items={quickActions} />

      <SyncToolbar
        statusText={summary?.cached ? "Served from instant server cache" : "Live order operations telemetry"}
        lastSync={lastSync}
        refreshing={refreshing}
        onRefresh={() => fetchDashboardData(true, true)}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
      />

      {/* 8 KPI Cards */}
      <p className="dash-section-lbl">Order Operations</p>
      <div className="stats-grid">
        <StatCard icon={<IconOrders />} label="Total Orders" value={fmtNum(k.totalOrders)} accent="#3b82f6" delay={0} loading={loading} onClick={() => handleJump("all")} />
        <StatCard icon={<IconOrders />} label="Today's Orders" value={fmtNum(k.todayOrders)} accent="#0ea5e9"
          badge={fmtCurrencyCompact(k.todayRevenue)} badgeTone="sky" delay={35} loading={loading} to="/orders" />
        <StatCard icon={<IconPending />} label="Pending" value={fmtNum(k.pendingOrders)} accent="#f59e0b"
          badge={k.pendingOrders > 0 ? "Needs review" : "Clear"} badgeTone={k.pendingOrders > 0 ? "amber" : "emerald"}
          delay={70} loading={loading} onClick={() => handleJump("pending")} />
        <StatCard icon={<IconConfirm />} label="Confirmed" value={fmtNum(k.confirmedOrders)} accent="#06b6d4" delay={105} loading={loading} onClick={() => handleJump("confirmed")} />
        <StatCard icon={<IconDelivery />} label="Shipped" value={fmtNum(k.shippedOrders)} accent="#8b5cf6" delay={140} loading={loading} onClick={() => handleJump("shipped")} />
        <StatCard icon={<IconDelivery />} label="Delivered" value={fmtNum(k.deliveredOrders)} accent="#10b981"
          badge={`${k.deliveryRate || 0}% rate`} badgeTone="emerald" delay={175} loading={loading} onClick={() => handleJump("delivered")} />
        <StatCard icon={<IconCancel />} label="Cancelled" value={fmtNum(k.cancelledOrders)} accent="#f43f5e" delay={210} loading={loading} onClick={() => handleJump("cancelled")} />
        <StatCard icon={<IconRevenue />} label="Delivered Rev" value={fmtCurrencyCompact(k.deliveredRevenue)} accent="#ec4899"
          subLabel={`Avg ${fmtCurrencyFull(k.avgOrderValue)}`} delay={245} loading={loading} to="/orders" />
      </div>

      {/* Pipeline */}
      <p className="dash-section-lbl">Fulfillment Pipeline</p>
      <PipelineBar segments={pipelineSegments} activeKey={filterStatus} onSelect={handleJump} />

      {/* 2-Column Analytics */}
      <p className="dash-section-lbl">Trends &amp; Payment Mix</p>
      <div className="dash-insights-grid">
        <TrendChartCard
          key={timeframe}
          title="Orders &amp; Revenue Trend"
          subtitle={timeframe === "7d" ? "Last 7 days activity" : "Yearly monthly breakdown"}
          series={activeSeries}
          timeframes={[{ key: "7d", label: "7 Days" }, { key: "yearly", label: "Yearly" }]}
          activeTimeframe={timeframe}
          onTimeframeChange={setTimeframe}
          metrics={[
            { key: "TotalSales", label: "Revenue (₹)", color: "#6366f1", colorEnd: "#a5b4fc", isCurrency: true, axis: "left" },
            { key: "OrderCount", label: "Orders", color: "#10b981", colorEnd: "#6ee7b7", isCurrency: false, axis: "right" },
          ]}
          modes={[
            { key: "both", label: "Both", dot: "linear-gradient(135deg,#6366f1,#10b981)", metricKeys: ["TotalSales", "OrderCount"] },
            { key: "rev", label: "Revenue", dot: "#6366f1", metricKeys: ["TotalSales"] },
            { key: "ord", label: "Orders", dot: "#10b981", metricKeys: ["OrderCount"] },
          ]}
          height={250}
          loading={loading}
        />

        <PaymentMixCard
          title="💳 Payment &amp; Operations Pulse"
          subtitle="Prepaid vs COD split &amp; channel snapshot"
          paymentSplit={summary?.paymentSplit}
          channelSplit={summary?.channelSplit}
          loading={loading}
          actionLink={{ to: "/users", label: "Users Info" }}
          tiles={[
            { label: "Total Users", value: fmtNum(k.totalUsers), color: "#8b5cf6", to: "/users" },
            { label: "Delivery Riders", value: fmtNum(k.totalRiders), color: "#0ea5e9" },
            { label: "Avg Order Value", value: fmtCurrencyFull(k.avgOrderValue), color: "#10b981" },
            { label: "Active Queue", value: fmtNum((k.pendingOrders || 0) + (k.confirmedOrders || 0) + (k.shippedOrders || 0)), color: "#f59e0b" },
          ]}
        />
      </div>

      {/* Orders Table with Inline Status Update */}
      <p className="dash-section-lbl" ref={ordersRef}>Recent Orders</p>
      <div className="dash-card">
        <div className="dash-card__header">
          <div>
            <h2 className="dash-card__title">Recent Orders ({filteredOrders.length})</h2>
            <p className="dash-card__sub">Update order statuses inline or expand to inspect items</p>
          </div>
          <div className="dash-card__actions">
            <div className="va-search">
              <span className="va-search-icon">🔍</span>
              <input
                type="text"
                className="va-search-input"
                placeholder="Search order ID, customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button
              className="dash-export-btn"
              onClick={() => {
                if (!exportOrdersCsv(filteredOrders, "vice_admin_orders")) {
                  context?.alertBox?.("error", "No orders to export");
                }
              }}
            >
              ⬇ CSV
            </button>
          </div>
        </div>

        <div className="dash-status-chips">
          {["all", ...ORDER_STATUS_OPTIONS].map((st) => (
            <button key={st} type="button" className={`dash-chip${filterStatus === st ? " active" : ""}`}
              onClick={() => setFilterStatus(st)}>
              {st === "all" ? "All" : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        <div className="relative overflow-x-auto">
          {loading ? (
            <div className="va-empty"><div className="va-empty-icon">⏳</div><div className="va-empty-title">Loading orders...</div></div>
          ) : filteredOrders.length === 0 ? (
            <div className="va-empty">
              <div className="va-empty-icon">📭</div>
              <div className="va-empty-title">No orders found</div>
              <div className="va-empty-text">Try adjusting your filters or search query</div>
            </div>
          ) : (
            <table className="dash-table">
              <thead>
                <tr>
                  <th></th><th>Order ID</th><th>Customer</th><th>Payment</th>
                  <th>Amount</th><th>Status</th><th>Date</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order, idx) => (
                  <React.Fragment key={order._id}>
                    <tr className="dash-table__row" style={{ "--i": idx }}>
                      <td>
                        <button className="dash-expand-btn" onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}>
                          {expandedIdx === idx ? <FaAngleUp className="text-[13px]" /> : <FaAngleDown className="text-[13px]" />}
                        </button>
                      </td>
                      <td data-label="Order ID"><span className="dash-table__id">#{order._id?.slice(-8) || "N/A"}</span></td>
                      <td data-label="Customer">
                        <div className="font-[600]">{order.userId?.name || "Guest"}</div>
                        <div className="text-[10px] text-[#94a3b8]">{order.userId?.email || ""}</div>
                      </td>
                      <td data-label="Payment">
                        {order?.paymentId ? <span className="dash-table__payment">Online</span> : <span className="dash-table__cod">COD</span>}
                      </td>
                      <td data-label="Amount"><span className="dash-table__amt">₹{fmtNum(order.totalAmt || 0)}</span></td>
                      <td data-label="Status">
                        <StatusSelect
                          orderId={order._id}
                          value={order.order_status}
                          disabled={updatingOrderId === order._id}
                          onChange={handleStatusChange}
                        />
                      </td>
                      <td data-label="Date" className="text-[11px] text-[#64748b] whitespace-nowrap">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "N/A"}
                      </td>
                      <td data-label="Action"><Link to="/orders" className="va-action-btn">Details</Link></td>
                    </tr>
                    {expandedIdx === idx && (
                      <tr className="dash-table__expand">
                        <td colSpan="8">
                          <div className="dash-expand-wrap">
                            <p className="dash-expand-title">📦 {order.products?.length || 0} item(s)</p>
                            <table className="dash-inner-table">
                              <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
                              <tbody>
                                {(order.products || []).map((item, i) => (
                                  <tr key={i}>
                                    <td className="dash-inner-table__name">{item?.productTitle}</td>
                                    <td>{item?.quantity}</td>
                                    <td>₹{fmtNum(item?.price || 0)}</td>
                                    <td className="font-[700] text-[#16a34a]">₹{fmtNum((item?.price || 0) * (item?.quantity || 0))}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViceAdminDashboard;
