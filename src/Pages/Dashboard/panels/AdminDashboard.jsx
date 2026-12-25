import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaAngleDown, FaAngleUp } from "react-icons/fa6";
import { Button, Pagination } from "@mui/material";
import { MyContext } from "../../../App";
import SearchBox from "../../../Components/SearchBox";
import AnimatedNumber from "../../../Components/AnimatedNumber";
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
  IconDelivery,
  IconUsers,
  IconRevenue,
  IconCategory,
  IconTag,
  IconTicket,
  IconWallet,
  IconPercent,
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

const EMPTY_KPIS = {
  totalProducts: 0, lowStockProducts: 0, outOfStockProducts: 0, featuredProducts: 0,
  totalCategories: 0, activeCoupons: 0, totalUsers: 0, totalSellers: 0,
  pendingSellers: 0, totalRiders: 0, newUsersThisMonth: 0,
  totalOrders: 0, pendingOrders: 0, confirmedOrders: 0, shippedOrders: 0,
  deliveredOrders: 0, cancelledOrders: 0, returnedOrders: 0,
  totalRevenue: 0, deliveredRevenue: 0, todayOrders: 0, todayRevenue: 0,
  avgOrderValue: 0, deliveryRate: 0,
};
const EMPTY_REVIEWS = { total: 0, avg: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }, recent: [] };
const EMPTY_SPLIT = { codCount: 0, codRevenue: 0, onlineCount: 0, onlineRevenue: 0 };

const summarizeReviewsList = (reviews = []) => {
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  for (const r of reviews) {
    const val = Number(r?.rating) || 0;
    sum += val;
    const rounded = Math.round(val);
    if (rounded >= 1 && rounded <= 5) breakdown[rounded]++;
  }
  const recent = [...reviews]
    .sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0))
    .slice(0, 5);
  return {
    total: reviews.length,
    avg: reviews.length > 0 ? Number((sum / reviews.length).toFixed(1)) : 0,
    breakdown,
    recent,
  };
};

const StarRow = ({ rating, size = 12 }) => {
  const r = Number(rating) || 0;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} style={{ color: r >= i ? "#fbbf24" : "#e2e8f0", display: "inline-flex" }}>
          <IconStar fill={r >= i} size={size} />
        </span>
      ))}
    </div>
  );
};

const ReviewsSnapshot = ({ reviewsSummary, loading, onRefresh, refreshing }) => {
  const total = Number(reviewsSummary?.total || 0);
  const avg = Number(reviewsSummary?.avg || 0).toFixed(1);
  const breakdown = reviewsSummary?.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const recent = reviewsSummary?.recent || [];

  const barBg = (star) =>
    star >= 4 ? "linear-gradient(90deg,#f59e0b,#fbbf24)"
    : star === 3 ? "linear-gradient(90deg,#f97316,#fb923c)"
    : "linear-gradient(90deg,#f43f5e,#fb7185)";

  return (
    <div className="reviews-section">
      <div className="reviews-section__header">
        <div>
          <h2 className="dash-card__title">
            <span style={{ color: "#ec4899", display: "inline-flex" }}><IconStar fill size={15} /></span>
            Customer Reviews
            <span className="rev-live-dot" />
          </h2>
          <p className="dash-card__sub">
            {total > 0 ? `${fmtNum(total)} total · avg ${avg} ★` : "No reviews yet"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onRefresh} disabled={refreshing} className="rev-refresh-btn">
            <IconRefresh spin={refreshing} />
            {refreshing ? "Updating…" : "Refresh"}
          </button>
          <Link to="/reviews" className="rev-viewall-btn">
            View All <IconArrowRight />
          </Link>
        </div>
      </div>

      <div className="reviews-section__body">
        <div className="reviews-stats">
          <div className="reviews-avg-card">
            <div className="reviews-avg-number">
              {loading ? <span className="rev-skel rev-skel--lg" /> : avg}
            </div>
            <StarRow rating={Number(avg)} size={16} />
            <p className="reviews-avg-sub">
              {loading ? <span className="rev-skel rev-skel--sm" /> : `Based on ${fmtNum(total)} reviews`}
            </p>
          </div>

          <div className="reviews-breakdown">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = Number(breakdown[star] || 0);
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={star} className="rev-bar-row">
                  <span className="rev-bar-label">{star}<IconStar fill size={9} /></span>
                  <div className="rev-bar-track">
                    <div className="rev-bar-fill" style={{ width: loading ? "0%" : `${pct}%`, background: barBg(star) }} />
                  </div>
                  <span className="rev-bar-count">{loading ? "—" : count}</span>
                </div>
              );
            })}
          </div>

          <div className="reviews-chips">
            {[
              { label: "Total",  val: total, color: "#6366f1", bg: "linear-gradient(135deg,#eef2ff,#f5f3ff)" },
              { label: "5 Star", val: Number(breakdown[5] || 0), color: "#d97706", bg: "linear-gradient(135deg,#fffbeb,#fef3c7)" },
              { label: "Low",    val: Number(breakdown[1] || 0) + Number(breakdown[2] || 0), color: "#e11d48", bg: "linear-gradient(135deg,#fff1f2,#ffe4e6)" },
            ].map((c) => (
              <div key={c.label} className="rev-chip" style={{ background: c.bg }}>
                <span className="rev-chip__val" style={{ color: c.color }}>
                  {loading ? "—" : <AnimatedNumber value={c.val} />}
                </span>
                <span className="rev-chip__label">{c.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="reviews-list">
          <p className="reviews-list__title">Recent reviews</p>
          {loading ? (
            <div>
              {[1, 2, 3].map((i) => (
                <div key={i} className="rev-card-skel">
                  <div className="rev-skel rev-skel--avatar" />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div className="rev-skel rev-skel--line" />
                    <div className="rev-skel rev-skel--line-sm" />
                  </div>
                </div>
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="rev-empty"><IconStar size={34} /><p>No reviews yet</p></div>
          ) : (
            <div>
              {recent.map((r, i) => (
                <div key={r._id || i} className="rev-card" style={{ "--i": i }}>
                  <div className="rev-card__avatar">
                    {r.image ? <img src={r.image} alt={r.userName} /> : <span>{r.userName?.[0]?.toUpperCase() || "U"}</span>}
                  </div>
                  <div className="rev-card__body">
                    <div className="rev-card__top">
                      <span className="rev-card__name">{r.userName || "Anonymous"}</span>
                      <StarRow rating={Number(r.rating)} size={11} />
                      <span className="rev-card__date">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}
                      </span>
                    </div>
                    <p className="rev-card__text">
                      {r.review?.length > 90 ? r.review.slice(0, 90) + "…" : r.review || "—"}
                    </p>
                  </div>
                </div>
              ))}
              <Link to="/reviews" className="rev-seemore">See all {fmtNum(total)} reviews →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const context = useContext(MyContext);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [usedFallback, setUsedFallback] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [ordersData, setOrdersData] = useState([]);
  const [totalOrderPages, setTotalOrderPages] = useState(1);
  const [pageOrder, setPageOrder] = useState(1);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [isOpenOrderdProduct, setIsOpenOrderdProduct] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [timeframe, setTimeframe] = useState("yearly");
  const [showInlineProducts, setShowInlineProducts] = useState(false);

  const ordersSectionRef = useRef(null);
  const isInitialMount = useRef(true);
  const greeting = useMemo(() => getGreeting(), []);

  const loadFallbackSummary = useCallback(async () => {
    const [countRes, ordersRes, salesRes, prodRes, revRes] = await Promise.allSettled([
      fetchDataFromApi("/api/order/count"),
      fetchDataFromApi("/api/order/order-list?page=1&limit=8"),
      fetchDataFromApi("/api/order/sales"),
      fetchDataFromApi("/api/product/getAllProducts?page=1&limit=1"),
      fetchDataFromApi("/api/user/getAllReviews"),
    ]);

    const orderList = ordersRes.status === "fulfilled" ? (ordersRes.value?.data || []) : [];
    const totalOrders = countRes.status === "fulfilled" ? Number(countRes.value?.count || orderList.length) : orderList.length;
    const totalProducts = prodRes.status === "fulfilled"
      ? Number(prodRes.value?.totalProducts || prodRes.value?.total || prodRes.value?.products?.length || 0)
      : 0;
    const monthlyRaw = salesRes.status === "fulfilled" ? (salesRes.value?.monthlySales || []) : [];
    const monthlySeries = monthlyRaw.map((m) => ({
      name: m?.name,
      TotalSales: Math.round(Number(m?.TotalSales || 0)),
      TotalUsers: 0,
      OrderCount: 0,
    }));
    const revArr = revRes.status === "fulfilled"
      ? (Array.isArray(revRes.value) ? revRes.value : revRes.value?.reviews || revRes.value?.data || [])
      : [];
    const totalRevenue = monthlySeries.reduce((s, m) => s + m.TotalSales, 0);
    const deliveredOrders = orderList.filter((o) => o.order_status?.toLowerCase() === "delivered").length;

    const fallbackPayload = {
      kpis: {
        ...EMPTY_KPIS,
        totalProducts,
        totalCategories: context?.catData?.length || 0,
        totalOrders,
        pendingOrders: orderList.filter((o) => o.order_status?.toLowerCase() === "pending").length,
        confirmedOrders: orderList.filter((o) => o.order_status?.toLowerCase() === "confirmed").length,
        shippedOrders: orderList.filter((o) => o.order_status?.toLowerCase() === "shipped").length,
        deliveredOrders,
        cancelledOrders: orderList.filter((o) => o.order_status?.toLowerCase() === "cancelled").length,
        totalRevenue,
        avgOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0,
        deliveryRate: orderList.length > 0 ? Number(((deliveredOrders / orderList.length) * 100).toFixed(1)) : 0,
      },
      paymentSplit: EMPTY_SPLIT,
      channelSplit: null,
      last7Days: [],
      monthlySeries,
      reviews: summarizeReviewsList(revArr),
      lowStockList: [],
      recentOrders: orderList,
      totalOrderPages: ordersRes.status === "fulfilled" ? Number(ordersRes.value?.totalPages || 1) : 1,
      currentYear: new Date().getFullYear(),
    };

    setUsedFallback(true);
    setSummary(fallbackPayload);
    if (pageOrder === 1 && !orderSearchQuery.trim()) {
      setOrdersData(orderList);
      setTotalOrderPages(fallbackPayload.totalOrderPages);
    }
    setLastSync(new Date());
  }, [context?.catData?.length, orderSearchQuery, pageOrder]);

  const loadDashboardSummary = useCallback(async (force = false, silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    context?.setProgress?.(35);

    try {
      const res = await fetchDataFromApi(`/api/order/admin/dashboard-summary${force ? "?force=true" : ""}`);
      if (res?.success && res?.kpis) {
        setUsedFallback(false);
        setSummary(res);
        setLastSync(new Date());
        if (pageOrder === 1 && !orderSearchQuery.trim()) {
          setOrdersData(res.recentOrders || []);
          setTotalOrderPages(res.totalOrderPages || 1);
        }
      } else {
        await loadFallbackSummary();
      }
    } catch {
      await loadFallbackSummary();
    } finally {
      setLoading(false);
      setRefreshing(false);
      context?.setProgress?.(100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageOrder, orderSearchQuery, loadFallbackSummary]);

  useEffect(() => {
    loadDashboardSummary(false, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useVisibilityPolling(() => loadDashboardSummary(false, true), 60000, autoRefresh);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const trimmed = orderSearchQuery.trim();
    if (pageOrder === 1 && !trimmed) {
      setOrdersData(summary?.recentOrders || []);
      setTotalOrderPages(summary?.totalOrderPages || 1);
      return;
    }
    const timer = setTimeout(async () => {
      setOrdersLoading(true);
      try {
        const res = await fetchDataFromApi(`/api/order/order-list?page=${pageOrder}&limit=8`);
        if (res?.error === false) {
          let list = res?.data || [];
          if (trimmed) {
            const q = trimmed.toLowerCase();
            list = list.filter((order) =>
              order._id?.toLowerCase().includes(q) ||
              order?.userId?.name?.toLowerCase().includes(q) ||
              order?.userId?.email?.toLowerCase().includes(q) ||
              order?.delivery_address?.mobile?.toString().includes(q) ||
              order?.createdAt?.includes(trimmed)
            );
          }
          setOrdersData(list);
          setTotalOrderPages(res?.totalPages || 1);
        }
      } finally {
        setOrdersLoading(false);
      }
    }, trimmed ? 260 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageOrder, orderSearchQuery]);

  const handleInlineStatusChange = async (orderId, newStatus) => {
    if (!orderId || !newStatus) return;
    setUpdatingOrderId(orderId);
    const prevOrders = ordersData;
    setOrdersData((curr) => curr.map((o) => (o._id === orderId ? { ...o, order_status: newStatus } : o)));
    try {
      const res = await editData(`/api/order/order-status/${orderId}`, { id: orderId, order_status: newStatus });
      if (res?.data?.success || res?.data?.error === false) {
        context?.alertBox?.("success", `Order updated to ${newStatus}`);
        loadDashboardSummary(true, true);
      } else {
        setOrdersData(prevOrders);
        context?.alertBox?.("error", res?.data?.message || "Failed to update status");
      }
    } catch {
      setOrdersData(prevOrders);
      context?.alertBox?.("error", "Network error updating order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleJumpToStatus = (status) => {
    setOrderStatusFilter(status);
    setTimeout(() => {
      ordersSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const kpis = summary?.kpis || EMPTY_KPIS;
  const reviewsSummary = summary?.reviews || EMPTY_REVIEWS;
  const paymentSplit = summary?.paymentSplit || EMPTY_SPLIT;
  const channelSplit = summary?.channelSplit || null;
  const monthlySeries = summary?.monthlySeries || [];
  const last7Days = summary?.last7Days || [];
  const lowStockList = summary?.lowStockList || [];

  const totalPaymentsCount = paymentSplit.onlineCount + paymentSplit.codCount;
  const onlinePct = totalPaymentsCount > 0 ? Math.round((paymentSplit.onlineCount / totalPaymentsCount) * 100) : 0;
  const codPct = totalPaymentsCount > 0 ? 100 - onlinePct : 0;
  const inFlightRevenue = Math.max(0, Number(kpis.totalRevenue || 0) - Number(kpis.deliveredRevenue || 0));

  const visibleOrders = useMemo(
    () => (ordersData || []).filter((o) => orderStatusFilter === "all" || o?.order_status?.toLowerCase() === orderStatusFilter),
    [ordersData, orderStatusFilter]
  );

  const quickItems = useMemo(() => [
    { label: "Products",    icon: <IconBox />,       to: "/products",                color: "#6366f1" },
    { label: "Orders",      icon: <IconOrders />,    to: "/orders",                  color: "#0ea5e9" },
    { label: "Wallet",      icon: <IconWallet />,    to: "/wallet/transactions",     color: "#10b981" },
    { label: "Commission",  icon: <IconPercent />,   to: "/commission-configuration",color: "#4f46e5" },
    { label: "Users",       icon: <IconUsers />,     to: "/users",                   color: "#8b5cf6" },
    { label: "Riders",      icon: <IconDelivery />,  to: "/riders",                  color: "#06b6d4" },
    { label: "Categories",  icon: <IconCategory />,  to: "/category/list",           color: "#f97316" },
    { label: "Go Market",   icon: <IconDelivery />,  to: "/go-market/markets",       color: "#7c3aed" },
    { label: "Reviews",     icon: <IconStar fill />, to: "/reviews",                 color: "#ec4899" },
    { label: "Coupons",     icon: <IconTicket />,    to: "/coupons",                 color: "#f43f5e" },
    { label: "Fees",        icon: <IconTag />,       to: "/commerce-settings",       color: "#14b8a6" },
    { label: "Analytics",   icon: <IconRevenue />,   to: "/order-analytics",         color: "#f59e0b" },
    { label: "Add Product", icon: <FaPlus size={14} />, onClick: () => context?.setIsOpenFullScreenPanel?.({ open: true, model: "Add Product" }), color: "#059669" },
  ], [context]);

  const pipelineSegments = [
    { key: "pending",   label: "Pending",   count: kpis.pendingOrders,   color: "#f59e0b" },
    { key: "confirmed", label: "Confirmed", count: kpis.confirmedOrders, color: "#0ea5e9" },
    { key: "shipped",   label: "Shipped",   count: kpis.shippedOrders,   color: "#8b5cf6" },
    { key: "delivered", label: "Delivered", count: kpis.deliveredOrders, color: "#10b981" },
    { key: "cancelled", label: "Cancelled", count: kpis.cancelledOrders, color: "#f43f5e" },
  ];

  const activeChartSeries = timeframe === "7d" ? last7Days : monthlySeries;
  const chartMetrics = timeframe === "7d"
    ? [
        { key: "TotalSales", label: "Sales (₹)", color: "#10b981", colorEnd: "#5eead4", isCurrency: true, axis: "left" },
        { key: "OrderCount", label: "Orders", color: "#6366f1", colorEnd: "#a5b4fc", isCurrency: false, axis: "right" },
      ]
    : [
        { key: "TotalSales", label: "Sales (₹)", color: "#10b981", colorEnd: "#5eead4", isCurrency: true, axis: "left" },
        { key: "OrderCount", label: "Orders", color: "#f97316", colorEnd: "#fdba74", isCurrency: false, axis: "right" },
        { key: "TotalUsers", label: "New Users", color: "#6366f1", colorEnd: "#c4b5fd", isCurrency: false, axis: "right" },
      ];
  const chartModes = timeframe === "7d"
    ? [
        { key: "combined", label: "Combined", dot: "linear-gradient(135deg,#10b981,#6366f1)", metricKeys: ["TotalSales", "OrderCount"] },
        { key: "sales", label: "Sales", dot: "#10b981", metricKeys: ["TotalSales"] },
        { key: "orders", label: "Orders", dot: "#6366f1", metricKeys: ["OrderCount"] },
      ]
    : [
        { key: "combined", label: "Sales + Users", dot: "linear-gradient(135deg,#10b981,#6366f1)", metricKeys: ["TotalSales", "TotalUsers"] },
        { key: "sales", label: "Revenue", dot: "#10b981", metricKeys: ["TotalSales"] },
        { key: "orders", label: "Orders", dot: "#f97316", metricKeys: ["OrderCount"] },
        { key: "users", label: "Users", dot: "#6366f1", metricKeys: ["TotalUsers"] },
      ];

  return (
    <div className="dash-page dx">
      {/* Hero Banner */}
      <div className="dash-hero">
        <div className="dash-hero__dots" />
        <div className="dash-hero__content">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <span className="dash-brand-badge"><span className="dash-brand-monogram">Z</span>ZeeDaddy</span>
            <span className="dash-hero__eyebrow" style={{ margin: 0 }}>Admin Command Center</span>
          </div>
          <h1 className="dash-hero__name">{greeting}, {context?.userData?.name?.split(" ")[0] || "Admin"} 👋</h1>
          <p className="dash-hero__sub">
            Real-time marketplace telemetry across Standard Store, Go Market verticals, Sellers, Riders &amp; Commission rules.
          </p>
          <div className="dash-hero__actions">
            <Button
              className="dash-hero__btn !capitalize"
              onClick={() => context?.setIsOpenFullScreenPanel?.({ open: true, model: "Add Product" })}
            >
              <FaPlus style={{ marginRight: 6 }} /> Add Product
            </Button>
            <button
              type="button"
              className="dash-hero__sync-btn"
              onClick={() => loadDashboardSummary(true, true)}
              disabled={refreshing || loading}
            >
              <IconRefresh spin={refreshing || loading} />
              {refreshing ? "Syncing…" : "Sync Now"}
            </button>
          </div>
        </div>

        <div className="dash-hero__stats">
          <div className="dash-hero__pills-row">
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Today&apos;s Revenue</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtCurrencyCompact(kpis.todayRevenue)}</p>
            </div>
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Today&apos;s Orders</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtNum(kpis.todayOrders)}</p>
            </div>
            <div className="dash-hero__pill">
              <p className="dash-hero__pill-lbl">Total Revenue</p>
              <p className="dash-hero__pill-val">{loading ? "…" : fmtCurrencyCompact(kpis.totalRevenue)}</p>
            </div>
          </div>
          <div className="dash-hero__live">
            <span className="dash-live-dot" />
            {usedFallback ? "Fallback Mode · Restart Backend for Turbo Speed" : "Turbo Mode · 20s Cached Aggregation"}
          </div>
        </div>
        <img src="/shop-illustration.webp" className="dash-hero__img" alt="" />
      </div>

      {/* Quick Access */}
      <p className="dash-section-lbl">Quick Access</p>
      <QuickActionsGrid items={quickItems} />

      {/* Sync Bar */}
      <SyncToolbar
        statusText={summary?.cached ? "Served from instant server cache" : "All KPIs live from MongoDB"}
        lastSync={lastSync}
        refreshing={refreshing}
        onRefresh={() => loadDashboardSummary(true, true)}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
      />

      {/* 10 KPI Cards */}
      <p className="dash-section-lbl">Store Overview</p>
      <div className="stats-grid">
        <StatCard icon={<IconRevenue />} label="Total Revenue" value={fmtCurrencyCompact(kpis.totalRevenue)} accent="#14b8a6"
          badge={kpis.todayRevenue > 0 ? `Today ${fmtCurrencyCompact(kpis.todayRevenue)}` : "No sales today"}
          badgeTone={kpis.todayRevenue > 0 ? "emerald" : "indigo"} subLabel={`Delivered ${fmtCurrencyCompact(kpis.deliveredRevenue)}`}
          delay={0} loading={loading} to="/order-analytics" />
        <StatCard icon={<IconOrders />} label="Total Orders" value={fmtNum(kpis.totalOrders)} accent="#0ea5e9"
          badge={`Today +${fmtNum(kpis.todayOrders)}`} badgeTone="sky" subLabel="All time orders"
          delay={30} loading={loading} to="/orders" />
        <StatCard icon={<IconDelivery />} label="Delivered" value={fmtNum(kpis.deliveredOrders)} accent="#10b981"
          badge={`${kpis.deliveryRate}% rate`} badgeTone="emerald" subLabel="Successfully fulfilled"
          delay={60} loading={loading} onClick={() => handleJumpToStatus("delivered")} />
        <StatCard icon={<IconPending />} label="Pending Orders" value={fmtNum(kpis.pendingOrders)} accent="#f59e0b"
          badge={kpis.pendingOrders > 0 ? "Action needed" : "All clear"} badgeTone={kpis.pendingOrders > 0 ? "amber" : "emerald"}
          subLabel={`${fmtNum(kpis.confirmedOrders)} confirmed`} delay={90} loading={loading} onClick={() => handleJumpToStatus("pending")} />
        <StatCard icon={<IconBox />} label="Total Products" value={fmtNum(kpis.totalProducts)} accent="#6366f1"
          badge={kpis.lowStockProducts + kpis.outOfStockProducts > 0 ? `${kpis.lowStockProducts + kpis.outOfStockProducts} low` : "Stock OK"}
          badgeTone={kpis.outOfStockProducts > 0 ? "rose" : kpis.lowStockProducts > 0 ? "amber" : "emerald"}
          subLabel={`${fmtNum(kpis.featuredProducts)} featured`} delay={120} loading={loading} to="/products" />
        <StatCard icon={<IconUsers />} label="Total Users" value={fmtNum(kpis.totalUsers)} accent="#8b5cf6"
          badge={`+${fmtNum(kpis.newUsersThisMonth)} this mo`} badgeTone="violet"
          subLabel={`${fmtNum(kpis.totalSellers)} sellers · ${fmtNum(kpis.totalRiders)} riders`} delay={150} loading={loading} to="/users" />
        <StatCard icon={<IconCategory />} label="Categories" value={fmtNum(kpis.totalCategories || context?.catData?.length)} accent="#f97316"
          subLabel="Active store categories" delay={180} loading={loading} to="/category/list" />
        <StatCard icon={<IconWallet />} label="Avg Order Value" value={fmtCurrencyFull(kpis.avgOrderValue)} accent="#06b6d4"
          badge={`Online ${onlinePct}%`} badgeTone="sky" subLabel={`COD ${codPct}% of orders`}
          delay={210} loading={loading} to="/order-analytics" />
        <StatCard icon={<IconTicket />} label="Active Coupons" value={fmtNum(kpis.activeCoupons)} accent="#f43f5e"
          badge={kpis.activeCoupons > 0 ? "Live offers" : "None active"} badgeTone={kpis.activeCoupons > 0 ? "rose" : "indigo"}
          subLabel="Promotional codes" delay={240} loading={loading} to="/coupons" />
        <StatCard icon={<IconStar fill />} label="Reviews" value={fmtNum(reviewsSummary.total)} accent="#ec4899"
          badge={`★ ${Number(reviewsSummary.avg || 0).toFixed(1)}`} badgeTone="amber" subLabel="Verified ratings"
          delay={270} loading={loading} to="/reviews" />
      </div>

      {/* Order Pipeline */}
      <p className="dash-section-lbl">Order Pipeline</p>
      <PipelineBar segments={pipelineSegments} activeKey={orderStatusFilter} onSelect={handleJumpToStatus} />

      {/* 2-Column Insights */}
      <p className="dash-section-lbl">Actionable Insights</p>
      <div className="dash-insights-grid">
        <div className="dash-card">
          <div className="dash-card__header">
            <div>
              <h2 className="dash-card__title">⚠️ Inventory &amp; Low Stock Alerts</h2>
              <p className="dash-card__sub">
                {kpis.outOfStockProducts} out of stock · {kpis.lowStockProducts} running low (≤5 qty)
              </p>
            </div>
            <Link to="/products" className="rev-viewall-btn">Manage <IconArrowRight /></Link>
          </div>
          <div className="dash-alerts-list">
            {loading ? (
              [1, 2, 3].map((i) => <div key={i} className="rev-skel rev-skel--line" style={{ height: 48, borderRadius: 6 }} />)
            ) : lowStockList.length === 0 ? (
              <div className="dash-empty" style={{ padding: "24px 12px" }}>✅ All products are well stocked!</div>
            ) : (
              lowStockList.map((p) => {
                const qty = Number(p?.countInStock || 0);
                const isOut = qty <= 0;
                return (
                  <div key={p._id} className="dash-alert-row">
                    <img src={p?.images?.[0] || "/logo.jpg"} alt={p?.name} className="dash-alert-row__img"
                      onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    <div className="dash-alert-row__meta">
                      <div className="dash-alert-row__name" title={p?.name}>{p?.name || "Unnamed product"}</div>
                      <div className="dash-alert-row__sub">{p?.catName || "Uncategorized"} · ₹{fmtNum(p?.price || 0)}</div>
                    </div>
                    <span className={`dash-stock-pill ${isOut ? "dash-stock-pill--out" : "dash-stock-pill--low"}`}>
                      {isOut ? "Out of stock" : `${qty} left`}
                    </span>
                    <button type="button" className="dash-alert-edit-btn"
                      onClick={() => context?.setIsOpenFullScreenPanel?.({ open: true, model: "Edit Product", id: p._id })}>
                      Restock
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <PaymentMixCard
          title="💳 Payment & Channel Mix"
          subtitle="Prepaid vs COD, Go Market vs Standard Store"
          paymentSplit={paymentSplit}
          channelSplit={channelSplit}
          actionLink={{ to: "/users", label: "View Team" }}
          loading={loading}
          tiles={[
            { label: "Pending Approvals", value: fmtNum(kpis.pendingSellers), hint: "Sellers awaiting review", color: kpis.pendingSellers > 0 ? "#f43f5e" : "#10b981", to: "/users" },
            { label: "Active Sellers", value: fmtNum(kpis.totalSellers), hint: "Across marketplace", color: "#6366f1", to: "/users" },
            { label: "Delivery Riders", value: fmtNum(kpis.totalRiders), hint: "Go Market fleet", color: "#0ea5e9", to: "/riders" },
            { label: "In-Flight Revenue", value: fmtCurrencyCompact(inFlightRevenue), hint: "Non-delivered orders", color: "#14b8a6", to: "/orders" },
          ]}
        />
      </div>

      {/* Interactive Analytics Chart */}
      <p className="dash-section-lbl">Analytics ({timeframe === "7d" ? "Last 7 Days" : summary?.currentYear || new Date().getFullYear()})</p>
      <TrendChartCard
        key={timeframe}
        title="Performance Analytics"
        subtitle={timeframe === "7d" ? "Daily orders & revenue over the last 7 days" : "Yearly monthly sales, orders & user growth"}
        series={activeChartSeries}
        timeframes={[
          { key: "yearly", label: "Yearly" },
          { key: "7d", label: "Last 7 Days" },
        ]}
        activeTimeframe={timeframe}
        onTimeframeChange={setTimeframe}
        metrics={chartMetrics}
        modes={chartModes}
        loading={loading}
      />

      {/* Recent Orders */}
      <p className="dash-section-lbl" ref={ordersSectionRef}>Recent Orders</p>
      <div className="dash-card">
        <div className="dash-card__header">
          <div>
            <h2 className="dash-card__title">Recent Orders</h2>
            <p className="dash-card__sub">Showing {visibleOrders.length} orders · update statuses inline directly from here</p>
          </div>
          <div className="dash-card__actions">
            <div className="dash-card__search">
              <SearchBox searchQuery={orderSearchQuery} setSearchQuery={setOrderSearchQuery} setPageOrder={setPageOrder} />
            </div>
            <button
              className="dash-export-btn"
              onClick={() => {
                if (!exportOrdersCsv(visibleOrders, "zeedaddy_admin_orders")) {
                  context?.alertBox?.("error", "No orders to export");
                }
              }}
            >
              ⬇ Export CSV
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
          <table className="dash-table">
            <thead>
              <tr>
                <th></th><th>Order ID</th><th>Payment</th><th>Customer</th>
                <th>Phone</th><th>Address</th><th>Pincode</th>
                <th>Amount</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {ordersLoading ? (
                <tr><td colSpan="10" className="dash-empty">Loading orders page {pageOrder}…</td></tr>
              ) : visibleOrders.map((order, index) => (
                <React.Fragment key={order._id}>
                  <tr className="dash-table__row" style={{ "--i": index }}>
                    <td>
                      <button className="dash-expand-btn" onClick={() => setIsOpenOrderdProduct(isOpenOrderdProduct === index ? null : index)}>
                        {isOpenOrderdProduct === index ? <FaAngleUp className="text-[13px]" /> : <FaAngleDown className="text-[13px]" />}
                      </button>
                    </td>
                    <td data-label="Order ID"><span className="dash-table__id">#{order?._id?.slice(-8)}</span></td>
                    <td data-label="Payment">
                      <span className="dash-table__payment">
                        {order?.paymentId ? order?.paymentId?.slice(0, 14) + "…" : <span className="dash-table__cod">COD</span>}
                      </span>
                    </td>
                    <td data-label="Customer" className="whitespace-nowrap font-[600]">
                      <div>{order?.userId?.name || "Guest"}</div>
                      <div className="text-[10px] text-[#94a3b8] font-[500]">{order?.userId?.email || ""}</div>
                    </td>
                    <td data-label="Phone" className="whitespace-nowrap">{order?.delivery_address?.mobile || "—"}</td>
                    <td data-label="Address">
                      <div className="dash-table__address">
                        <span className="dash-table__addr-type">{order?.delivery_address?.addressType}</span>
                        <span className="dash-table__addr-text">
                          {[order?.delivery_address?.address_line1, order?.delivery_address?.city, order?.delivery_address?.state].filter(Boolean).join(", ")}
                        </span>
                      </div>
                    </td>
                    <td data-label="Pincode" className="whitespace-nowrap">{order?.delivery_address?.pincode || "—"}</td>
                    <td data-label="Amount"><span className="dash-table__amt">₹{fmtNum(order?.totalAmt || 0)}</span></td>
                    <td data-label="Status">
                      <StatusSelect orderId={order?._id} value={order?.order_status}
                        disabled={updatingOrderId === order?._id} onChange={handleInlineStatusChange} />
                    </td>
                    <td data-label="Date" className="whitespace-nowrap text-[11px] text-[#64748b]">{order?.createdAt?.split("T")[0]}</td>
                  </tr>

                  {isOpenOrderdProduct === index && (
                    <tr className="dash-table__expand">
                      <td colSpan="10">
                        <div className="dash-expand-wrap">
                          <p className="dash-expand-title">
                            📦 Order Items — {order?.products?.length || 0} product{order?.products?.length !== 1 ? "s" : ""}
                          </p>
                          <table className="dash-inner-table">
                            <thead><tr><th>Product</th><th>Image</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
                            <tbody>
                              {order?.products?.map((item, i) => (
                                <tr key={i}>
                                  <td>
                                    <div className="dash-inner-table__name">{item?.productTitle}</div>
                                    <div className="dash-inner-table__id">{item?.productId || item?._id}</div>
                                  </td>
                                  <td><img src={item?.image} alt={item?.productTitle} className="w-[38px] h-[38px] rounded-[5px] object-cover border border-[#e2e8f0]" /></td>
                                  <td className="font-[700]">{item?.quantity}</td>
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
          {!ordersLoading && visibleOrders.length === 0 && (
            <div className="dash-empty">No orders found matching the selected filter</div>
          )}
        </div>

        {totalOrderPages > 1 && (
          <div className="flex items-center justify-center py-4">
            <Pagination showFirstButton showLastButton count={totalOrderPages} page={pageOrder} onChange={(e, value) => setPageOrder(value)} />
          </div>
        )}
      </div>

      {/* Reviews */}
      <p className="dash-section-lbl">Reviews Overview</p>
      <ReviewsSnapshot reviewsSummary={reviewsSummary} loading={loading} refreshing={refreshing} onRefresh={() => loadDashboardSummary(true, true)} />

      {/* On-Demand Product Catalog */}
      <p className="dash-section-lbl">Product Catalog</p>
      <div className="dash-catalog-card">
        <div className="dash-catalog-card__info">
          <h3>Product Catalog Quick Drawer</h3>
          <p>Kept collapsed by default so your dashboard loads instantly in milliseconds.</p>
          <div className="dash-catalog-card__pills">
            <span className="stat-card__badge stat-card__badge--indigo">{fmtNum(kpis.totalProducts)} total</span>
            <span className="stat-card__badge stat-card__badge--amber">{fmtNum(kpis.lowStockProducts)} low stock</span>
            <span className="stat-card__badge stat-card__badge--rose">{fmtNum(kpis.outOfStockProducts)} out of stock</span>
          </div>
        </div>
        <div className="dash-catalog-card__actions">
          <button type="button" className="dash-refresh-btn" onClick={() => setShowInlineProducts((p) => !p)}>
            {showInlineProducts ? "Collapse Inline Table ▲" : "Load Product Catalog Inline ▼"}
          </button>
          <Link to="/products" className="rev-viewall-btn">Open Full Products Page <IconArrowRight /></Link>
        </div>
      </div>

      {showInlineProducts && <div style={{ marginBottom: 18 }}><Products /></div>}
    </div>
  );
};

export default AdminDashboard;
