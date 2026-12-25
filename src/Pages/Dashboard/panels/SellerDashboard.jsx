import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaAngleDown, FaAngleUp } from "react-icons/fa6";
import { MyContext } from "../../../App";
import { fetchDataFromApi, editData } from "../../../utils/api";
import Products from "../../Products";
import {
  ORDER_STATUS_OPTIONS,
  fmtNum,
  fmtCurrencyCompact,
  fmtCurrencyFull,
  getGreeting,
  exportOrdersCsv,
  useVisibilityPolling,
  IconBox,
  IconOrders,
  IconPending,
  IconConfirm,
  IconDelivery,
  IconRevenue,
  IconWallet,
  IconStore,
  IconUsers,
  IconTicket,
  IconStar,
  IconRefresh,
  IconArrowRight,
  StatCard,
  StatusSelect,
  SyncToolbar,
  QuickActionsGrid,
  PipelineBar,
  PaymentMixCard,
  TrendChartCard,
} from "../components/DashboardShared";

const TRX_META = {
  DEPOSIT:        { label: "↓ Deposit",        bg: "#dcfce7", color: "#166534", sign: "+", amtColor: "#16a34a" },
  WITHDRAW:       { label: "↑ Withdraw",       bg: "#ffe4e6", color: "#9f1239", sign: "−", amtColor: "#e11d48" },
  COMMISSION:     { label: "% Commission",     bg: "#f3e8ff", color: "#7e22ce", sign: "−", amtColor: "#7e22ce" },
  ADMIN_TRANSFER: { label: "⇄ Admin Transfer", bg: "#e0f2fe", color: "#0369a1", sign: "+", amtColor: "#0284c7" },
};

const TrxRow = ({ trx, index }) => {
  const typeKey = String(trx?.type || "DEPOSIT").toUpperCase();
  const meta = TRX_META[typeKey] || TRX_META.DEPOSIT;
  const statusMap = {
    PENDING:  { bg: "#fef3c7", color: "#92400e" },
    APPROVED: { bg: "#dcfce7", color: "#166534" },
    REJECTED: { bg: "#ffe4e6", color: "#9f1239" },
  };
  const st = statusMap[trx?.status] || statusMap.PENDING;

  return (
    <tr className="sdb-trx__row" style={{ "--i": index }}>
      <td>
        <span className="sdb-trx__type" style={{ background: meta.bg, color: meta.color }}>
          {meta.label}
        </span>
      </td>
      <td className="sdb-trx__amt" style={{ color: meta.amtColor }}>
        {meta.sign}₹{fmtNum(trx?.amount || 0)}
      </td>
      <td><span className="sdb-trx__badge" style={{ background: st.bg, color: st.color }}>{trx?.status}</span></td>
      <td className="sdb-trx__note">{trx?.note || "—"}</td>
      <td className="sdb-trx__date">{trx?.createdAt ? new Date(trx.createdAt).toLocaleDateString("en-IN") : "—"}</td>
    </tr>
  );
};

const SellerDashboard = () => {
  const context = useContext(MyContext);
  const [stats, setStats] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [commissionRate, setCommissionRate] = useState(20);
  const [trxList, setTrxList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wLoading, setWLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  const [showAllTrx, setShowAllTrx] = useState(false);
  const [showSellerProducts, setShowSellerProducts] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const ordersRef = useRef(null);
  const greeting = useMemo(() => getGreeting(), []);
  const isMarketSeller = context?.userData?.role === "MARKET_SELLER";

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setWLoading(true);
    } else {
      setRefreshing(true);
    }
    setError(null);

    const [statsResult, walletResult] = await Promise.allSettled([
      fetchDataFromApi("/api/order/seller/dashboard-stats"),
      fetchDataFromApi("/api/user/wallet/overview"),
    ]);

    if (statsResult.status === "fulfilled" && (statsResult.value?.success || statsResult.value?.error === false)) {
      setStats(statsResult.value);
      setLastSync(new Date());
    } else {
      setError("Could not refresh store stats — check connection");
    }

    if (walletResult.status === "fulfilled" && (walletResult.value?.error === false || walletResult.value?.success)) {
      setWallet(walletResult.value?.wallet || null);
      setTrxList(walletResult.value?.transactions || []);
      if (walletResult.value?.commissionRate !== undefined) {
        setCommissionRate(Number(walletResult.value.commissionRate));
      }
    }

    setLoading(false);
    setWLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchAll(false);
  }, [fetchAll]);

  useVisibilityPolling(() => fetchAll(true), 60000, autoRefresh);

  const handleStatusChange = async (orderId, newStatus) => {
    if (!orderId || !newStatus) return;
    setUpdatingOrderId(orderId);
    const prevOrders = stats?.recentOrders || [];
    setStats((curr) =>
      curr
        ? { ...curr, recentOrders: (curr.recentOrders || []).map((o) => (o._id === orderId ? { ...o, order_status: newStatus } : o)) }
        : curr
    );
    try {
      const res = await editData(`/api/order/order-status/${orderId}`, { id: orderId, order_status: newStatus });
      if (res?.data?.success || res?.data?.error === false) {
        context?.alertBox?.("success", `Order updated to ${newStatus}`);
        fetchAll(true);
      } else {
        setStats((curr) => (curr ? { ...curr, recentOrders: prevOrders } : curr));
        context?.alertBox?.("error", res?.data?.message || "Failed to update status");
      }
    } catch {
      setStats((curr) => (curr ? { ...curr, recentOrders: prevOrders } : curr));
      context?.alertBox?.("error", "Network error updating order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleJump = (status) => {
    setOrderStatusFilter(status);
    setTimeout(() => ordersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const s = stats || {};
  const recentOrders = s.recentOrders || [];
  const lowStockList = s.lowStockList || [];
  const visibleTrx = showAllTrx ? trxList : trxList.slice(0, 6);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return recentOrders.filter((o) => {
      const statusOk = orderStatusFilter === "all" || o?.order_status?.toLowerCase() === orderStatusFilter;
      const searchOk = !q ||
        o?._id?.toLowerCase().includes(q) ||
        o?.userId?.name?.toLowerCase().includes(q) ||
        o?.userId?.email?.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [recentOrders, orderStatusFilter, orderSearch]);

  const quickItems = useMemo(
    () =>
      isMarketSeller
        ? [
            { label: "Market Orders", icon: <IconOrders />, to: "/orders", color: "#0ea5e9" },
            { label: "Delivery Riders", icon: <IconUsers />, to: "/riders", color: "#06b6d4" },
            { label: "Coupons", icon: <IconTicket />, to: "/coupons", color: "#ec4899" },
            { label: "Wallet", icon: <IconWallet />, to: "/wallet/transactions", color: "#10b981" },
            { label: "My Profile", icon: <IconStore />, to: "/profile", color: "#8b5cf6" },
          ]
        : [
            { label: "Add Product", icon: <FaPlus size={14} />, onClick: () => context?.setIsOpenFullScreenPanel?.({ open: true, model: "Add Product" }), color: "#10b981" },
            { label: "My Products", icon: <IconBox />, to: "/products", color: "#6366f1" },
            { label: "My Orders", icon: <IconOrders />, to: "/orders", color: "#0ea5e9" },
            { label: "Reviews", icon: <IconStar fill />, to: "/reviews", color: "#ec4899" },
            { label: "Store Profile", icon: <IconStore />, to: "/seller/store-profile", color: "#f97316" },
            { label: "Wallet", icon: <IconWallet />, to: "/wallet/transactions", color: "#14b8a6" },
          ],
    [isMarketSeller, context]
  );

  const pipelineSegments = [
    { key: "pending",   label: "Pending",   count: s.pendingOrders || 0,   color: "#f59e0b" },
    { key: "confirmed", label: "Confirmed", count: s.confirmedOrders || 0, color: "#0ea5e9" },
    { key: "shipped",   label: "Shipped",   count: s.shippedOrders || 0,   color: "#8b5cf6" },
    { key: "delivered", label: "Delivered", count: s.deliveredOrders || 0, color: "#10b981" },
    { key: "cancelled", label: "Cancelled", count: s.cancelledOrders || 0, color: "#f43f5e" },
  ];

  const heroGradient = isMarketSeller
    ? "linear-gradient(120deg, #0d9488 0%, #0ea5e9 40%, #6366f1 75%, #8b5cf6 100%)"
    : "linear-gradient(120deg, #4f46e5 0%, #7c3aed 38%, #db2777 72%, #f97316 100%)";

  return (
    <div className="sdb-wrap dx">
      {/* Hero */}
      <div className="sdb-hero" style={{ "--hg": heroGradient }}>
        <div className="sdb-hero__dots" />
        <div className="sdb-hero__left">
          <p className="sdb-hero__tag">{isMarketSeller ? "🏬 Market Seller Panel" : "🏪 Seller Command Center"}</p>
          <h1 className="sdb-hero__name">{greeting}, {context?.userData?.name?.split(" ")[0] || "Seller"} 👋</h1>
          <p className="sdb-hero__sub">
            {context?.userData?.storeProfile?.storeName
              ? `${context.userData.storeProfile.storeName} — live analytics, orders & payouts`
              : context?.userData?.sellerMarketId?.name
                ? `${context.userData.sellerMarketId.name} — market-wide operations`
                : "Your real-time store performance at a glance"}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span className="sdb-hero__live"><span className="sdb-dot" />Live · Fast Aggregation</span>
            <span className="sdb-hero__live">Commission Rate: {commissionRate}%</span>
          </div>
        </div>
        <div className="sdb-hero__right">
          <div className="dash-hero__pills-row">
            <div className="sdb-hero__pill">
              <p className="sdb-hero__pill-lbl">Today&apos;s Orders</p>
              <p className="sdb-hero__pill-val">{loading ? "…" : fmtNum(s.todayOrders)}</p>
            </div>
            <div className="sdb-hero__pill">
              <p className="sdb-hero__pill-lbl">Today&apos;s Sales</p>
              <p className="sdb-hero__pill-val">{loading ? "…" : fmtCurrencyCompact(s.todayEarning)}</p>
            </div>
            <div className="sdb-hero__pill">
              <p className="sdb-hero__pill-lbl">Available Balance</p>
              <p className="sdb-hero__pill-val">{wLoading ? "…" : fmtCurrencyCompact(wallet?.availableBalance)}</p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="sdb-err">
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {error}<button onClick={() => fetchAll(false)}>Retry</button>
        </div>
      )}

      <p className="dash-section-lbl">Quick Actions</p>
      <QuickActionsGrid items={quickItems} />

      <SyncToolbar
        statusText={isMarketSeller ? "Market-wide live order telemetry" : "Your store KPIs live from MongoDB"}
        lastSync={lastSync}
        refreshing={refreshing || loading}
        onRefresh={() => fetchAll(true)}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
      />

      {/* 8 KPI Cards */}
      <p className="dash-section-lbl">{isMarketSeller ? "Market Overview" : "Store Overview"}</p>
      <div className="stats-grid">
        <StatCard icon={<IconBox />} label="Total Products" value={fmtNum(s.totalProducts)} accent="#6366f1"
          subLabel={isMarketSeller && s.marketMeta ? `${s.marketMeta.shopsCount} shops · ${s.marketMeta.restaurantsCount} rest.` : "In your store"}
          delay={0} loading={loading} to={isMarketSeller ? undefined : "/products"} />
        <StatCard icon={<IconOrders />} label="Total Orders" value={fmtNum(s.totalOrders)} accent="#0ea5e9"
          badge={`Today +${fmtNum(s.todayOrders)}`} badgeTone="sky" subLabel="All time" delay={35} loading={loading} to="/orders" />
        <StatCard icon={<IconPending />} label="Pending Orders" value={fmtNum(s.pendingOrders)} accent="#f59e0b"
          badge={s.pendingOrders > 0 ? "Action needed" : "Clear"} badgeTone={s.pendingOrders > 0 ? "amber" : "emerald"}
          subLabel="Awaiting confirmation" delay={70} loading={loading} onClick={() => handleJump("pending")} />
        <StatCard icon={<IconConfirm />} label="Confirmed" value={fmtNum(s.confirmedOrders)} accent="#10b981"
          subLabel="Ready to ship" delay={105} loading={loading} onClick={() => handleJump("confirmed")} />
        <StatCard icon={<IconDelivery />} label="Shipped" value={fmtNum(s.shippedOrders)} accent="#8b5cf6"
          subLabel="In transit" delay={140} loading={loading} onClick={() => handleJump("shipped")} />
        <StatCard icon={<IconDelivery />} label="Delivered" value={fmtNum(s.deliveredOrders)} accent="#3b82f6"
          badge={`${s.deliveryRate || 0}% rate`} badgeTone="emerald" subLabel="Completed" delay={175} loading={loading} onClick={() => handleJump("delivered")} />
        <StatCard icon={<IconRevenue />} label="Total Earnings" value={fmtCurrencyCompact(s.totalEarning)} accent="#14b8a6"
          subLabel={`Avg ${fmtCurrencyFull(s.avgOrderValue)}`} delay={210} loading={loading} to="/wallet/transactions" />
        <StatCard icon={<IconWallet />} label="Pending Earn" value={fmtCurrencyCompact(s.pendingEarning)} accent="#ec4899"
          subLabel="Confirmed + shipped" delay={245} loading={loading} to="/wallet/transactions" />
      </div>

      {/* Pipeline */}
      <p className="dash-section-lbl">Order Pipeline</p>
      <PipelineBar segments={pipelineSegments} activeKey={orderStatusFilter} onSelect={handleJump} />

      {/* 2-Column Growth Center */}
      <p className="dash-section-lbl">Sales Trend &amp; Wallet Pulse</p>
      <div className="dash-insights-grid">
        <TrendChartCard
          title="Last 7 Days Sales &amp; Orders"
          subtitle="Daily revenue and order volume"
          series={s.last7Days || []}
          metrics={[
            { key: "TotalSales", label: "Sales (₹)", color: "#10b981", colorEnd: "#6ee7b7", isCurrency: true, axis: "left" },
            { key: "OrderCount", label: "Orders", color: "#6366f1", colorEnd: "#a5b4fc", isCurrency: false, axis: "right" },
          ]}
          modes={[
            { key: "both", label: "Both", dot: "linear-gradient(135deg,#10b981,#6366f1)", metricKeys: ["TotalSales", "OrderCount"] },
            { key: "sales", label: "Sales", dot: "#10b981", metricKeys: ["TotalSales"] },
            { key: "orders", label: "Orders", dot: "#6366f1", metricKeys: ["OrderCount"] },
          ]}
          height={250}
          loading={loading}
        />

        <PaymentMixCard
          title="💳 Payment Mix &amp; Wallet"
          subtitle="Prepaid vs COD &amp; commission snapshot"
          paymentSplit={s.paymentSplit}
          actionLink={{ to: "/wallet/transactions", label: "Open Wallet" }}
          loading={wLoading}
          tiles={[
            { label: "Available Balance", value: fmtCurrencyCompact(wallet?.availableBalance), color: "#10b981", to: "/wallet/transactions" },
            { label: "Total Deposited", value: fmtCurrencyCompact(wallet?.totalDeposited), color: "#6366f1" },
            { label: "Commission Paid", value: fmtCurrencyCompact(wallet?.totalCommissionPaid), color: "#8b5cf6" },
            { label: "Role Commission", value: `${commissionRate}%`, hint: "Admin configured", color: "#ec4899" },
          ]}
        />
      </div>

      {/* Recent Orders with Inline Status Update */}
      <p className="dash-section-lbl" ref={ordersRef}>Recent Orders</p>
      <div className="dash-card">
        <div className="dash-card__header">
          <div>
            <h2 className="dash-card__title">Recent Orders ({filteredOrders.length})</h2>
            <p className="dash-card__sub">Update order statuses inline directly from your dashboard</p>
          </div>
          <div className="dash-card__actions">
            <div className="va-search">
              <span className="va-search-icon">🔍</span>
              <input
                type="text"
                className="va-search-input"
                placeholder="Search order ID, customer..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
              />
            </div>
            <button
              className="dash-export-btn"
              onClick={() => {
                if (!exportOrdersCsv(filteredOrders, "seller_orders")) {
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
            <button key={st} type="button" className={`dash-chip${orderStatusFilter === st ? " active" : ""}`}
              onClick={() => setOrderStatusFilter(st)}>
              {st === "all" ? "All" : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        <div className="relative overflow-x-auto">
          {loading ? (
            <div className="dash-empty">Loading recent orders…</div>
          ) : filteredOrders.length === 0 ? (
            <div className="dash-empty">No orders found matching your filter</div>
          ) : (
            <table className="dash-table">
              <thead>
                <tr>
                  <th></th><th>Order ID</th><th>Customer</th><th>Payment</th><th>Amount</th><th>Status</th><th>Date</th>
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
                      <td data-label="Order ID"><span className="dash-table__id">#{String(order._id).slice(-8)}</span></td>
                      <td data-label="Customer">
                        <div className="font-[600]">{order.userId?.name || "Guest"}</div>
                        <div className="text-[10px] text-[#94a3b8]">{order.delivery_address?.city || ""}</div>
                      </td>
                      <td data-label="Payment">
                        {order?.paymentId ? <span className="dash-table__payment">Online</span> : <span className="dash-table__cod">COD</span>}
                      </td>
                      <td data-label="Amount"><span className="dash-table__amt">₹{fmtNum(order.totalAmt || 0)}</span></td>
                      <td data-label="Status">
                        <StatusSelect orderId={order._id} value={order.order_status}
                          disabled={updatingOrderId === order._id} onChange={handleStatusChange} />
                      </td>
                      <td data-label="Date" className="text-[11px] text-[#64748b] whitespace-nowrap">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN") : "—"}
                      </td>
                    </tr>
                    {expandedIdx === idx && (
                      <tr className="dash-table__expand">
                        <td colSpan="7">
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

      {/* Low Stock Alerts (standard seller only) */}
      {!isMarketSeller && lowStockList.length > 0 && (
        <>
          <p className="dash-section-lbl">Low Stock Alerts</p>
          <div className="dash-card">
            <div className="dash-card__header">
              <div>
                <h2 className="dash-card__title">⚠️ Products Running Low</h2>
                <p className="dash-card__sub">Restock these items quickly to avoid missed sales</p>
              </div>
              <Link to="/products" className="rev-viewall-btn">Manage Products <IconArrowRight /></Link>
            </div>
            <div className="dash-alerts-list">
              {lowStockList.map((p) => {
                const qty = Number(p?.countInStock || 0);
                return (
                  <div key={p._id} className="dash-alert-row">
                    <img src={p?.images?.[0] || "/logo.jpg"} alt={p?.name} className="dash-alert-row__img"
                      onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    <div className="dash-alert-row__meta">
                      <div className="dash-alert-row__name">{p?.name}</div>
                      <div className="dash-alert-row__sub">{p?.catName || "Uncategorized"} · ₹{fmtNum(p?.price || 0)}</div>
                    </div>
                    <span className={`dash-stock-pill ${qty <= 0 ? "dash-stock-pill--out" : "dash-stock-pill--low"}`}>
                      {qty <= 0 ? "Out of stock" : `${qty} left`}
                    </span>
                    <button type="button" className="dash-alert-edit-btn"
                      onClick={() => context?.setIsOpenFullScreenPanel?.({ open: true, model: "Edit Product", id: p._id })}>
                      Restock
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Wallet Transactions */}
      <p className="dash-section-lbl">Transaction History</p>
      <div className="sdb-trx-wrap">
        <div className="sdb-trx-header">
          <span className="sdb-trx-title">Wallet Transactions</span>
          <span className="sdb-trx-count">{trxList.length} total</span>
        </div>
        {wLoading ? (
          <div style={{ padding: 16 }}>{[1, 2, 3].map((i) => <div key={i} className="sdb-skel sdb-skel--md" style={{ marginBottom: 10 }} />)}</div>
        ) : trxList.length === 0 ? (
          <div className="sdb-trx-empty">No transactions yet</div>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table className="sdb-trx">
                <thead><tr><th>Type</th><th>Amount</th><th>Status</th><th>Note</th><th>Date</th></tr></thead>
                <tbody>{visibleTrx.map((trx, i) => <TrxRow key={trx?._id || i} trx={trx} index={i} />)}</tbody>
              </table>
            </div>
            {trxList.length > 6 && (
              <div className="sdb-showall">
                <button onClick={() => setShowAllTrx((p) => !p)}>
                  {showAllTrx ? "Show less ↑" : `Show all ${trxList.length} transactions ↓`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Inline Products Launcher */}
      {!isMarketSeller && (
        <>
          <p className="dash-section-lbl">Your Products</p>
          <div className="dash-catalog-card">
            <div className="dash-catalog-card__info">
              <h3>Manage Your Product Catalog</h3>
              <p>{fmtNum(s.totalProducts)} products listed in your store. Expand inline or open the full catalog.</p>
            </div>
            <div className="dash-catalog-card__actions">
              <button type="button" className="dash-refresh-btn" onClick={() => setShowSellerProducts((p) => !p)}>
                {showSellerProducts ? "Hide Inline Table ▲" : "Load Products Inline ▼"}
              </button>
              <Link to="/products" className="rev-viewall-btn">Open Products <IconArrowRight /></Link>
            </div>
          </div>
          {showSellerProducts && <Products />}
        </>
      )}
    </div>
  );
};

export default SellerDashboard;
