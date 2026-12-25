import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { RxDashboard } from "react-icons/rx";
import { RiProductHuntLine } from "react-icons/ri";
import { TbCategory, TbAdjustments, TbChartLine } from "react-icons/tb";
import { IoBagCheckOutline, IoStorefrontOutline, IoWalletOutline, IoImageOutline } from "react-icons/io5";
import { IoMdLogOut } from "react-icons/io";
import { FiUsers, FiChevronDown, FiX, FiSearch, FiPlus } from "react-icons/fi";
import {
  MdOutlineRateReview, MdOutlineViewCarousel, MdOutlinePermMedia,
  MdOutlineArticle, MdLocalOffer, MdOutlinePercent,
} from "react-icons/md";
import { MyContext } from "../../App";
import { PwaInstallButton } from "../PwaInstallPrompt";

const SELLER_ROLES = [
  "SELLER", "MARKET_SELLER", "GROCERY_SELLER", "RESTAURANT_SELLER", "FASHION_SELLER",
  "ELECTRONICS_SELLER", "MEDICAL_SELLER", "BEAUTY_SELLER", "HOME_KITCHEN_SELLER",
  "GIFTS_TOYS_SELLER", "BOOKS_STATIONERY_SELLER", "JEWELLERY_SELLER",
  "HARDWARE_SELLER", "AUTOMOBILE_SELLER",
];
const isSellerRole = (role) => SELLER_ROLES.includes(role);

const roleLabels = {
  ADMIN: "🛡️ Admin Panel",
  VICE_ADMIN: "👔 Vice Admin Panel",
  SELLER: "🏪 Seller Panel",
  MARKET_SELLER: "🏬 Market Seller Panel",
  GROCERY_SELLER: "🛒 Grocery Seller Panel",
  RESTAURANT_SELLER: "🍽️ Restaurant Seller Panel",
  FASHION_SELLER: "👕 Fashion Seller Panel",
  ELECTRONICS_SELLER: "📱 Electronics Seller Panel",
  MEDICAL_SELLER: "💊 Medical Seller Panel",
  BEAUTY_SELLER: "💄 Beauty Seller Panel",
  HOME_KITCHEN_SELLER: "🏠 Home & Kitchen Panel",
  GIFTS_TOYS_SELLER: "🎁 Gifts & Toys Panel",
  BOOKS_STATIONERY_SELLER: "📚 Books & Stationery",
  JEWELLERY_SELLER: "💎 Jewellery Panel",
  HARDWARE_SELLER: "🔧 Hardware Panel",
  AUTOMOBILE_SELLER: "🚗 Automobile Panel",
  DELIVERY_RIDER: "🚴 Delivery Rider Panel",
};

const ROLE_GRADIENTS = {
  ADMIN: "linear-gradient(120deg, #4f46e5, #7c3aed, #ec4899, #f97316)",
  VICE_ADMIN: "linear-gradient(120deg, #0284c7, #4f46e5, #8b5cf6)",
  SELLER: "linear-gradient(120deg, #7c3aed, #db2777, #f97316)",
  MARKET_SELLER: "linear-gradient(120deg, #0d9488, #0284c7, #6366f1)",
  GROCERY_SELLER: "linear-gradient(120deg, #059669, #10b981, #0ea5e9)",
  RESTAURANT_SELLER: "linear-gradient(120deg, #ea580c, #f43f5e, #f59e0b)",
  DELIVERY_RIDER: "linear-gradient(120deg, #0891b2, #14b8a6, #10b981)",
};

const GO_MARKET_SHOP_SELLERS = [
  "GROCERY_SELLER", "FASHION_SELLER", "ELECTRONICS_SELLER", "MEDICAL_SELLER",
  "BEAUTY_SELLER", "HOME_KITCHEN_SELLER", "GIFTS_TOYS_SELLER",
  "BOOKS_STATIONERY_SELLER", "JEWELLERY_SELLER", "HARDWARE_SELLER", "AUTOMOBILE_SELLER",
];

const GROUP_ROUTES = {
  attributes: ["/product/addRams", "/product/addSize", "/product/addWeight"],
  catalog: ["/category", "/subCategory"],
  banners: ["/banners", "/bannerV1", "/bannerlist2"],
  media: ["/homeSlider", "/slider"],
  goMarket: ["/go-market", "/commerce-settings"],
};

const MOBILE_BREAKPOINT = 992;

const K = {
  blue: "#3B82F6", orange: "#FF6B2B", green: "#10B981", amber: "#F59E0B", violet: "#8B5CF6",
  cyan: "#06B6D4", pink: "#EC4899", indigo: "#6366F1", purple: "#A855F7", rose: "#F43F5E",
  teal: "#14B8A6", lime: "#65A30D", emerald: "#059669",
};

const stagger = (sel, base, step) =>
  Array.from({ length: 24 }, (_, i) => `${sel}:nth-child(${i + 1}){animation-delay:${base + i * step}ms}`).join("");

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
.sb, .sb * { box-sizing: border-box; font-family: 'Outfit', system-ui, sans-serif; -webkit-tap-highlight-color: transparent; }

.sb { position: fixed; top: 0; left: 0; z-index: 52; height: 100%; display: flex; flex-direction: column; overflow: hidden;
  background: linear-gradient(180deg, #FFFFFF 0%, #FAF8FF 58%, #F4F9FF 100%); border-right: 1px solid #E2E8F0;
  box-shadow: 4px 0 22px rgba(79,70,229,.06); transition: width .32s cubic-bezier(.65,0,.25,1); }
.sb-inner { min-width: 200px; height: 100%; display: flex; flex-direction: column; }

@keyframes sb-in { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
@keyframes sb-grad { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }

.sb-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 11px 14px; border-bottom: 1px solid #E2E8F0; flex-shrink: 0; }
.sb-top img { width: 145px; max-width: 100%; transition: transform .25s; }
.sb-top a:hover img { transform: scale(1.02); }
.sb-close { display: none; width: 32px; height: 32px; border: 0; border-radius: 6px; background: #F1F5F9; color: #64748B; cursor: pointer;
  place-items: center; flex-shrink: 0; transition: background .2s, color .2s; }
.sb-close:hover { background: #FEE2E2; color: #EF4444; }

.sb-role { display: block; margin: 9px 11px 6px; padding: 9px 11px; border-radius: 5px; text-decoration: none; flex-shrink: 0; color: #fff;
  background-size: 240% 240%; animation: sb-grad 10s ease infinite;
  box-shadow: 0 8px 18px -10px rgba(79,70,229,.45); transition: transform .2s, filter .2s; }
.sb-role:hover { transform: translateY(-1px); filter: brightness(1.05); }
.sb-role small { display: block; font-size: 9px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; opacity: .88; }
.sb-role b { display: block; margin-top: 1px; font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* Quick Action 3-button strip */
.sb-qbar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin: 0 11px 7px; flex-shrink: 0; }
.sb-qbtn {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  padding: 6px 4px; border-radius: 6px; border: 1px solid #E2E8F0; background: #F8FAFC;
  color: #334155; font-size: 9.5px; font-weight: 700; text-decoration: none; cursor: pointer;
  transition: all .16s;
}
.sb-qbtn:hover { background: var(--qc, #4f46e5); border-color: var(--qc, #4f46e5); color: #fff; transform: translateY(-1px); }

/* Sidebar search filter */
.sb-search { position: relative; margin: 0 11px 6px; flex-shrink: 0; }
.sb-search-ico { position: absolute; left: 9px; top: 50%; transform: translateY(-50%); color: #94A3B8; font-size: 13px; pointer-events: none; }
.sb-search input {
  width: 100%; height: 31px; padding: 0 26px 0 28px; border-radius: 6px;
  border: 1px solid #E2E8F0; background: #F8FAFC; color: #0F172A; font-size: 11.5px; font-weight: 500;
  outline: none; transition: border-color .18s, background .18s, box-shadow .18s;
}
.sb-search input:focus { border-color: #6366F1; background: #fff; box-shadow: 0 0 0 2px rgba(99,102,241,.14); }
.sb-search-clr {
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 18px; height: 18px; border: 0; border-radius: 4px; background: #E2E8F0; color: #475569;
  display: grid; place-items: center; cursor: pointer; font-size: 11px;
}

.sb-nav { flex: 1; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; list-style: none; margin: 0; padding: 2px 9px 8px; }
.sb-nav::-webkit-scrollbar { width: 4px; }
.sb-nav::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 4px; }
.sb-nav > li { animation: sb-in .35s cubic-bezier(.2,.8,.2,1) both; }
${stagger(".sb-nav > li", 0, 14)}

.sb-label-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 9px 3px; }
.sb-label { padding: 11px 9px 3px; font-size: 9.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #94A3B8; user-select: none; }
.sb-exp-btn {
  border: 0; background: #EEF2FF; color: #4F46E5; font-size: 9px; font-weight: 700;
  padding: 2px 6px; border-radius: 4px; cursor: pointer;
}
.sb-exp-btn:hover { background: #4F46E5; color: #fff; }

.sb-item { --c: ${K.blue}; position: relative; display: flex; align-items: center; gap: 9px; margin: 2px 0; padding: 6.5px 9px; border-radius: 4px;
  font-size: 12px; font-weight: 500; color: #334155; cursor: pointer; text-decoration: none;
  transition: background .18s, color .18s, transform .18s, box-shadow .18s; }
.sb-item:hover { background: color-mix(in srgb, var(--c) 9%, white); color: #0F172A; transform: translateX(2px); }
.sb-item:active { transform: scale(.98); }
.sb-chip { width: 26px; height: 26px; border-radius: 6px; display: grid; place-items: center; flex-shrink: 0; font-size: 14px; color: var(--c);
  background: color-mix(in srgb, var(--c) 14%, white); transition: background .2s, color .2s; }
.sb-item.on { color: #fff; transform: none; background: linear-gradient(135deg, var(--c), color-mix(in srgb, var(--c) 62%, #EC4899));
  box-shadow: 0 6px 14px -6px color-mix(in srgb, var(--c) 50%, transparent); font-weight: 600; }
.sb-item.on .sb-chip { background: rgba(255,255,255,.22); color: #fff; }
.sb-txt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sb-pip { width: 6px; height: 6px; border-radius: 50%; background: #fff; opacity: .9; }
.sb-chev { color: #94A3B8; transition: transform .28s cubic-bezier(.65,0,.25,1); }
.sb-item.open .sb-chev { transform: rotate(180deg); }
.sb-item.open { background: color-mix(in srgb, var(--c) 8%, white); font-weight: 600; }

.sb-sub { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .28s cubic-bezier(.65,0,.25,1); }
.sb-sub.open { grid-template-rows: 1fr; }
.sb-sub > ul { overflow: hidden; list-style: none; margin: 0 0 0 17px; padding: 0 0 0 9px; border-left: 1.5px dashed #CBD5E1; }
.sb-sub.open > ul { margin-top: 2px; margin-bottom: 4px; }
.sb-subitem { --c: ${K.blue}; display: flex; align-items: center; gap: 7px; margin: 1px 0; padding: 5.5px 9px; border-radius: 6px; font-size: 11.5px; font-weight: 500;
  color: #475569; text-decoration: none; transition: background .16s, color .16s, transform .16s; }
.sb-subitem:hover { color: var(--c); background: color-mix(in srgb, var(--c) 8%, white); transform: translateX(2px); }
.sb-subitem i { width: 5px; height: 5px; border-radius: 50%; background: #CBD5E1; flex-shrink: 0; }
.sb-subitem:hover i { background: var(--c); }
.sb-subitem.on { color: var(--c); background: color-mix(in srgb, var(--c) 12%, white); font-weight: 700; }
.sb-subitem.on i { background: var(--c); }

.sb-no-match { padding: 18px 10px; text-align: center; font-size: 11.5px; color: #94A3B8; font-weight: 600; }

.sb-foot { padding: 9px 11px; border-top: 1px solid #E2E8F0; background: #FAF8FF; flex-shrink: 0; display: grid; gap: 7px; }
.sb-user-card {
  display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 4px;
  border: 1px solid #E2E8F0; background: #fff; text-decoration: none; color: #0F172A;
  transition: border-color .18s;
}
.sb-user-card:hover { border-color: #6366F1; }
.sb-uav {
  position: relative; width: 28px; height: 28px; border-radius: 6px; flex-shrink: 0;
  background: linear-gradient(135deg, #4f46e5, #ec4899); color: #fff;
  display: grid; place-items: center; font-size: 11px; font-weight: 800;
}
.sb-uav img { width: 100%; height: 100%; object-fit: cover; border-radius: 6px; }
.sb-udot { position: absolute; right: -2px; bottom: -2px; width: 8px; height: 8px; border-radius: 50%; background: #10b981; border: 1.5px solid #fff; }
.sb-uname { font-size: 11.5px; font-weight: 700; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sb-uemail { font-size: 9.5px; color: #64748B; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.sb-logout { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 7.5px 10px; border: 1px solid #FECDD3; border-radius: 4px; background: #FFF1F2;
  color: #E11D48; font-size: 12px; font-weight: 700; cursor: pointer; transition: background .2s, color .2s; }
.sb-logout:hover { background: linear-gradient(135deg, #F43F5E, #FF6B2B); color: #fff; border-color: transparent; }

.sb-overlay { position: fixed; inset: 0; z-index: 51; background: rgba(15,23,42,.45); backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px);
  opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.sb-overlay.show { opacity: 1; pointer-events: auto; }

.sb.mobile { width: min(84vw, 300px); height: 100vh; height: 100dvh; border-right: 0; border-radius: 0 6px 6px 0;
  transform: translateX(-102%); visibility: hidden; box-shadow: none;
  transition: transform .36s cubic-bezier(.32,.72,0,1), visibility 0s linear .36s, box-shadow .36s; }
.sb.mobile.open { transform: translateX(0); visibility: visible; box-shadow: 12px 0 36px rgba(15,23,42,.26);
  transition: transform .36s cubic-bezier(.32,.72,0,1), visibility 0s, box-shadow .36s; }
.sb.mobile.drag { transition: none; }
.sb.mobile .sb-inner { min-width: 0; }
.sb.mobile .sb-close { display: grid; }
.sb.mobile .sb-top { padding-top: calc(11px + env(safe-area-inset-top)); }
.sb.mobile .sb-foot { padding-bottom: calc(9px + env(safe-area-inset-bottom)); }
.sb.mobile:not(.open) .sb-nav > li, .sb.mobile:not(.open) .sb-role { animation: none; opacity: 0; }

@media (hover: none) {
  .sb-item:hover, .sb-subitem:hover, .sb-role:hover, .sb-qbtn:hover { transform: none; }
}
@media (prefers-reduced-motion: reduce) { .sb, .sb *, .sb-overlay { animation: none !important; transition: none !important; } }
`;

const GroupLabel = ({ label, right }) => (
  right ? (
    <li className="sb-label-row">
      <span className="sb-label" style={{ padding: 0 }}>{label}</span>
      {right}
    </li>
  ) : <li className="sb-label">{label}</li>
);

const NavItem = ({ to, icon: Icon, label, color = K.blue, active, loading, onNav }) => (
  <li>
    <Link to={to} onClick={() => onNav?.(to)} className={`sb-item${active ? " on" : ""}`} style={{ "--c": color }}>
      {Icon && <span className="sb-chip"><Icon /></span>}
      <span className="sb-txt">{label}</span>
      {loading ? <span className="zd-sb-spin" /> : active ? <span className="sb-pip" /> : null}
    </Link>
  </li>
);

const CollapseGroup = ({ icon: Icon, label, color = K.indigo, open, onToggle, children }) => (
  <li>
    <div onClick={onToggle} className={`sb-item${open ? " open" : ""}`} style={{ "--c": color }} role="button" aria-expanded={open}>
      {Icon && <span className="sb-chip"><Icon /></span>}
      <span className="sb-txt">{label}</span>
      <FiChevronDown size={13} className="sb-chev" />
    </div>
    <div className={`sb-sub${open ? " open" : ""}`}><ul>{children}</ul></div>
  </li>
);

const SubItem = ({ to, label, color = K.blue, active, loading, onNav }) => (
  <li>
    <Link to={to} onClick={() => onNav?.(to)} className={`sb-subitem${active ? " on" : ""}`} style={{ "--c": color }}>
      <i />{label}
      {loading && <span className="zd-sb-spin" style={{ width: 11, height: 11 }} />}
    </Link>
  </li>
);

const getInitials = (name) => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "ZD";
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const Sidebar = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();
  const location = useLocation();

  const userRole = context?.userData?.role || "USER";
  const isAdmin = userRole === "ADMIN";
  const isViceAdmin = userRole === "VICE_ADMIN";
  const isSeller = isSellerRole(userRole);
  const isGrocerySeller = userRole === "GROCERY_SELLER";
  const isRestaurantSeller = userRole === "RESTAURANT_SELLER";
  const isDeliveryRider = userRole === "DELIVERY_RIDER";
  const isGoMarketSeller = GO_MARKET_SHOP_SELLERS.includes(userRole) || isRestaurantSeller;
  const isMarketSeller = userRole === "MARKET_SELLER";
  const canManageProducts = isAdmin || (isSeller && !isMarketSeller);

  const isMobile = context?.windowWidth < MOBILE_BREAKPOINT;
  const isOpen = context?.isSidebarOpen === true;

  const [query, setQuery] = useState("");
  const [navigatingTo, setNavigatingTo] = useState(null);
  const [openGroups, setOpenGroups] = useState({
    attributes: false, catalog: false, media: false, banners: false, goMarket: false,
  });

  useEffect(() => {
    setNavigatingTo(null);
  }, [location.pathname]);

  const handleNavClick = (to) => {
    if (to && to !== location.pathname) {
      setNavigatingTo(to);
      window.setTimeout(() => setNavigatingTo((cur) => (cur === to ? null : cur)), 600);
    }
    closeSidebar();
  };

  const q = query.trim().toLowerCase();
  const matchText = (label) => !q || String(label).toLowerCase().includes(q);
  const toggleGroup = (key) => setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  const allExpanded = Object.values(openGroups).every(Boolean);
  const toggleAllGroups = () => {
    const nextVal = !allExpanded;
    setOpenGroups({ attributes: nextVal, catalog: nextVal, media: nextVal, banners: nextVal, goMarket: nextVal });
  };

  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      Object.entries(GROUP_ROUTES).forEach(([key, paths]) => {
        if (paths.some((p) => location.pathname.startsWith(p))) next[key] = true;
      });
      return next;
    });
  }, [location.pathname]);

  const closeSidebar = () => {
    if (isMobile) context?.setisSidebarOpen(false);
  };

  useEffect(() => {
    if (!(isMobile && isOpen)) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && context?.setisSidebarOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMobile, isOpen, context]);

  // Swipe-left to close mobile drawer
  const touch = useRef({ x: 0, y: 0, active: false, locked: false });
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const onTouchStart = (e) => {
    if (!isMobile) return;
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, active: true, locked: false };
  };
  const onTouchMove = (e) => {
    const s = touch.current;
    if (!isMobile || !s.active) return;
    const t = e.touches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (!s.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { s.active = false; return; }
      s.locked = true;
      setDragging(true);
    }
    setDragX(Math.min(0, dx));
  };
  const onTouchEnd = () => {
    const s = touch.current;
    s.active = false;
    if (!s.locked) return;
    setDragging(false);
    if (dragX < -70) closeSidebar();
    setDragX(0);
  };

  const logout = () => {
    closeSidebar();
    context.logout(navigate);
  };

  const openAddProduct = () => {
    closeSidebar();
    context?.setIsOpenFullScreenPanel({ open: true, model: "Add Product" });
  };

  const isActive = (path) => (path === "/" ? location.pathname === "/" : location.pathname.startsWith(path));
  const nav = (to, icon, label, color) => (
    matchText(label) ? <NavItem key={to + label} to={to} icon={icon} label={label} color={color} active={isActive(to)} loading={navigatingTo === to} onNav={handleNavClick} /> : null
  );
  const renderGroup = (key, icon, label, color, items) => {
    const visible = q ? items.filter((it) => matchText(it.label) || matchText(label)) : items;
    if (!visible.length) return null;
    const groupOpen = q ? true : openGroups[key];
    return (
      <CollapseGroup key={key} icon={icon} label={label} color={color} open={groupOpen} onToggle={() => toggleGroup(key)}>
        {visible.map((it) => (
          <SubItem key={it.to} to={it.to} label={it.label} color={it.color || color} active={isActive(it.to)} loading={navigatingTo === it.to} onNav={handleNavClick} />
        ))}
      </CollapseGroup>
    );
  };

  const quickActions = useMemo(() => {
    if (isAdmin) return [
      { label: "Add Item", icon: FiPlus, color: "#4f46e5", onClick: openAddProduct },
      { label: "Orders", icon: IoBagCheckOutline, color: "#10b981", to: "/orders" },
      { label: "Analytics", icon: TbChartLine, color: "#ec4899", to: "/order-analytics" },
    ];
    if (canManageProducts) return [
      { label: isRestaurantSeller ? "Add Dish" : "Add Item", icon: FiPlus, color: "#f97316", onClick: openAddProduct },
      { label: "Orders", icon: IoBagCheckOutline, color: "#10b981", to: "/orders" },
      { label: "Wallet", icon: IoWalletOutline, color: "#6366f1", to: "/wallet/transactions" },
    ];
    if (isMarketSeller) return [
      { label: "Orders", icon: IoBagCheckOutline, color: "#10b981", to: "/orders" },
      { label: "Coupons", icon: MdLocalOffer, color: "#ec4899", to: "/coupons" },
      { label: "Riders", icon: FiUsers, color: "#0ea5e9", to: "/riders" },
    ];
    if (isViceAdmin) return [
      { label: "Orders", icon: IoBagCheckOutline, color: "#10b981", to: "/orders" },
      { label: "Users", icon: FiUsers, color: "#8b5cf6", to: "/users" },
      { label: "Profile", icon: FiUsers, color: "#4f46e5", to: "/profile" },
    ];
    return [
      { label: "Orders", icon: IoBagCheckOutline, color: "#10b981", to: "/orders" },
      { label: "Wallet", icon: IoWalletOutline, color: "#059669", to: "/wallet/transactions" },
      { label: "Profile", icon: FiUsers, color: "#6366f1", to: "/profile" },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, canManageProducts, isRestaurantSeller, isMarketSeller, isViceAdmin]);

  const roleGrad = ROLE_GRADIENTS[userRole] || "linear-gradient(120deg, #6366F1, #8B5CF6, #EC4899)";
  const sidebarClass = `sb${isMobile ? " mobile" : ""}${isMobile && isOpen ? " open" : ""}${dragging ? " drag" : ""}`;
  const sidebarStyle = isMobile
    ? dragging ? { transform: `translateX(${dragX}px)` } : undefined
    : { width: isOpen ? "20%" : "0px" };

  const attributeItems = [
    { to: "/product/addRams", label: "Add / Manage RAM", color: K.violet },
    { to: "/product/addSize", label: "Add / Manage Size", color: K.pink },
    { to: "/product/addWeight", label: "Add / Manage Weight", color: K.cyan },
  ];

  const catalogItems = [
    { to: "/category/list", label: "Categories", color: K.indigo },
    { to: "/subCategory/list", label: "Sub Categories", color: K.blue },
  ];

  const bannerItems = [
    { to: "/banners/management", label: "Banners Hub", color: K.teal },
    { to: "/bannerV1/list", label: "Home Banners V1", color: K.cyan },
    { to: "/bannerlist2/List", label: "Home Banners V2", color: K.indigo },
  ];

  const sliderItems = [
    { to: "/homeSlider/list", label: "Home Slider", color: K.lime },
  ];

  const goMarketItems = [
    { to: "/go-market/markets", label: "Manage Markets", color: K.orange },
    { to: "/go-market/categories", label: "Categories", color: K.orange },
    { to: "/go-market/subcategories", label: "Parent Categories", color: K.orange },
    { to: "/go-market/subsubcategories", label: "Sub Sub Categories", color: K.orange },
    { to: "/go-market/grocery-shops", label: "Grocery Shops", color: K.orange },
    { to: "/go-market/restaurants", label: "Restaurants", color: K.orange },
    { to: "/go-market/products", label: "Grocery Products", color: K.orange },
    { to: "/go-market/menus", label: "Menus", color: K.orange },
    { to: "/go-market/items", label: "Restaurant Items", color: K.orange },
    { to: "/go-market/owners", label: "Shop Owners", color: K.orange },
    { to: "/commerce-settings", label: "Fees & Collections", color: K.orange },
  ];

  const attrGroupEl = canManageProducts ? renderGroup("attributes", TbAdjustments, "Product Attributes", K.violet, attributeItems) : null;
  const catalogGroupEl = isAdmin ? renderGroup("catalog", TbCategory, "Catalog", K.indigo, catalogItems) : null;
  const bannerGroupEl = isAdmin ? renderGroup("banners", MdOutlinePermMedia, "Banners", K.teal, bannerItems) : null;
  const sliderGroupEl = isAdmin ? renderGroup("media", MdOutlineViewCarousel, "Sliders", K.lime, sliderItems) : null;
  const goMarketGroupEl = isAdmin ? renderGroup("goMarket", IoStorefrontOutline, "Go Market", K.orange, goMarketItems) : null;

  const mainItems = [
    nav("/", RxDashboard, "Dashboard", K.blue),
    canManageProducts ? nav("/products", RiProductHuntLine,
      isGrocerySeller ? "My Grocery Products" : isRestaurantSeller ? "My Menu Items" : isSeller ? "My Products" : "Products", K.orange) : null,
    (isAdmin || isViceAdmin || isSeller) ? nav("/orders", IoBagCheckOutline, isMarketSeller ? "Market Orders" : isSeller ? "My Orders" : "All Orders", K.green) : null,
    isAdmin ? nav("/order-analytics", TbChartLine, "Order Analytics", K.pink) : null,
    isAdmin ? nav("/reviews", MdOutlineRateReview, "All Reviews", K.amber) : null,
    isSeller ? nav("/reviews", MdOutlineRateReview, "My Reviews", K.amber) : null,
  ].filter(Boolean);

  const mgmtItems = isAdmin ? [
    nav("/users", FiUsers, "Users & Sellers", K.violet),
    nav("/riders", FiUsers, "Delivery Riders", K.cyan),
    nav("/coupons", MdLocalOffer, "Coupons", K.pink),
    catalogGroupEl,
  ].filter(Boolean) : [];

  const contentItems = isAdmin ? [
    nav("/blog/list", MdOutlineArticle, "Blog Posts", K.purple),
    nav("/manageLogo", IoImageOutline, "Manage Logo", K.rose),
    bannerGroupEl,
    sliderGroupEl,
  ].filter(Boolean) : [];

  const financeItems = isAdmin ? [
    nav("/wallet/transactions", IoWalletOutline, "Wallet Requests", K.emerald),
    nav("/commission-configuration", MdOutlinePercent, "Commission Config", K.indigo),
  ].filter(Boolean) : [];

  const sellerItems = isSeller ? [
    isMarketSeller ? nav("/coupons", MdLocalOffer, "Coupons & Discounts", K.pink) : null,
    isMarketSeller ? nav("/riders", FiUsers, "Delivery Riders", K.cyan) : null,
    isGoMarketSeller ? nav("/seller/store-ops", IoStorefrontOutline, isRestaurantSeller ? "Kitchen Operations" : "Store Operations", K.orange) : null,
    isGoMarketSeller ? nav(isRestaurantSeller ? "/seller/go-market/restaurant" : "/seller/go-market/shop", IoStorefrontOutline, isRestaurantSeller ? "Restaurant Profile" : "Shop Profile", K.violet) : null,
    isGoMarketSeller ? nav("/coupons", MdLocalOffer, "Coupons & Offers", K.pink) : null,
    (!isGoMarketSeller && !isMarketSeller) ? nav("/seller/store-profile", IoStorefrontOutline, "Store Profile", K.orange) : null,
    nav("/wallet/transactions", IoWalletOutline, "Wallet & Transactions", K.emerald),
  ].filter(Boolean) : [];

  const riderItems = isDeliveryRider ? [
    nav("/orders", IoBagCheckOutline, "Available Orders", K.green),
    nav("/wallet/transactions", IoWalletOutline, "Earnings & Wallet", K.emerald),
    nav("/profile", FiUsers, "My Profile", K.violet),
  ].filter(Boolean) : [];

  const viceItems = isViceAdmin ? [
    nav("/users", FiUsers, "Users Info", K.violet),
    nav("/profile", FiUsers, "My Profile", K.cyan),
  ].filter(Boolean) : [];

  const hasAnyResult = (
    mainItems.length + (attrGroupEl ? 1 : 0) + mgmtItems.length +
    contentItems.length + (goMarketGroupEl ? 1 : 0) + financeItems.length +
    sellerItems.length + riderItems.length + viceItems.length
  ) > 0;

  return (
    <>
      <style>{CSS}</style>

      {isMobile && <div className={`sb-overlay${isOpen ? " show" : ""}`} onClick={closeSidebar} aria-hidden="true" />}

      <aside
        className={sidebarClass}
        style={sidebarStyle}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        aria-hidden={isMobile && !isOpen}
      >
        <div className="sb-inner">

          {/* Logo + close */}
          <div className="sb-top">
            <Link to="/" onClick={closeSidebar}>
              <img src={localStorage.getItem("logo")} className="md:min-w-[160px]" alt="ZeeDaddy logo" />
            </Link>
            <button type="button" className="sb-close" onClick={closeSidebar} aria-label="Close menu"><FiX size={16} /></button>
          </div>

          {/* Role Badge */}
          <Link to="/profile" className="sb-role" style={{ backgroundImage: roleGrad }} onClick={closeSidebar}>
            <small>Workspace</small>
            <b>{roleLabels[userRole] || "👤 Control Panel"}</b>
          </Link>

          {/* Role-Aware Quick Actions */}
          <div className="sb-qbar">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              if (qa.onClick) {
                return (
                  <button key={qa.label} type="button" className="sb-qbtn" style={{ "--qc": qa.color }} onClick={qa.onClick}>
                    <Icon size={13} />
                    <span>{qa.label}</span>
                  </button>
                );
              }
              return (
                <Link key={qa.label} to={qa.to} onClick={() => handleNavClick(qa.to)} className="sb-qbtn" style={{ "--qc": qa.color }}>
                  {navigatingTo === qa.to ? <span className="zd-inline-spin" style={{ width: 13, height: 13 }} /> : <Icon size={13} />}
                  <span>{qa.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Live Menu Search */}
          <div className="sb-search">
            <FiSearch className="sb-search-ico" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search menu, RAM, Size…"
              aria-label="Filter sidebar menu"
            />
            {query && (
              <button type="button" className="sb-search-clr" onClick={() => setQuery("")} aria-label="Clear filter">×</button>
            )}
          </div>

          {/* Navigation */}
          <ul className="sb-nav">
            {!hasAnyResult && <li className="sb-no-match">No menu item matches “{query}”</li>}

            {mainItems.length > 0 && (
              <>
                <GroupLabel
                  label="Main"
                  right={isAdmin && !q ? (
                    <button type="button" className="sb-exp-btn" onClick={toggleAllGroups}>
                      {allExpanded ? "Collapse" : "Expand"}
                    </button>
                  ) : null}
                />
                {mainItems}
              </>
            )}

            {attrGroupEl && (
              <>
                <GroupLabel label="Product Attributes" />
                {attrGroupEl}
              </>
            )}

            {mgmtItems.length > 0 && (
              <>
                <GroupLabel label="Management" />
                {mgmtItems}
              </>
            )}

            {contentItems.length > 0 && (
              <>
                <GroupLabel label="Content & Media" />
                {contentItems}
              </>
            )}

            {goMarketGroupEl && (
              <>
                <GroupLabel label="Go Market" />
                {goMarketGroupEl}
              </>
            )}

            {financeItems.length > 0 && (
              <>
                <GroupLabel label="Finance" />
                {financeItems}
              </>
            )}

            {sellerItems.length > 0 && (
              <>
                <GroupLabel label={isGoMarketSeller ? "Quick Commerce" : isMarketSeller ? "My Market" : "My Store"} />
                {sellerItems}
              </>
            )}

            {riderItems.length > 0 && (
              <>
                <GroupLabel label="Delivery" />
                {riderItems}
              </>
            )}

            {viceItems.length > 0 && (
              <>
                <GroupLabel label="Vice Admin" />
                {viceItems}
              </>
            )}
          </ul>

          {/* Account card + Logout */}
          <div className="sb-foot">
            {context?.userData && (
              <Link to="/profile" onClick={closeSidebar} className="sb-user-card">
                <div className="sb-uav">
                  {context.userData.avatar ? (
                    <img src={context.userData.avatar} alt="" />
                  ) : getInitials(context.userData.name)}
                  <span className="sb-udot" />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="sb-uname">{context.userData.name || "Account"}</div>
                  <div className="sb-uemail">{context.userData.email || ""}</div>
                </div>
              </Link>
            )}
            <PwaInstallButton compact />
            <button onClick={logout} className="sb-logout">
              <IoMdLogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
