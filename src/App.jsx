import "./App.css";
import "./responsive.css";
import React, { createContext, useState, useEffect, useContext, useMemo, useCallback, useRef } from 'react';
import { createBrowserRouter, RouterProvider, Navigate, Outlet, useLocation } from "react-router-dom";
import { createTheme, ThemeProvider } from '@mui/material/styles';

// Pages
import Dashboard from "./Pages/Dashboard";
import Header from "./Components/Header";
import Sidebar from "./Components/Sidebar";
import Login from "./Pages/Login";
import SignUp from "./Pages/SignUp";
import Products from "./Pages/Products";
import StoreProfile from "./Pages/StoreProfile";
import WalletPage from "./Pages/Wallet";
import HomeSliderBanners from "./Pages/HomeSliderBanners";
import CategoryList from "./Pages/Categegory";
import SubCategoryList from "./Pages/Categegory/subCatList";
import Users from "./Pages/Users";
import Orders from "./Pages/Orders";
import OrderAnalytics from "./Pages/Orders/OrderAnalyticsDashboard";
import ForgotPassword from "./Pages/ForgotPassword";
import VerifyAccount from "./Pages/VerifyAccount";
import ChangePassword from "./Pages/ChangePassword";
import Reviewpage from "./Pages/ReviewsPage";
import ManageLogo from "./Pages/ManageLogo";
import AddBlog from "./Pages/Blog/addBlog";
import toast, { Toaster } from 'react-hot-toast';
import { fetchDataFromApi } from "./utils/api";
import Profile from "./Pages/Profile";
import ProductDetails from "./Pages/Products/productDetails";
import ProductViewer from "./Pages/Products/ProductViewer";
import AddRAMS from "./Pages/Products/addRAMS";
import AddWeight from "./Pages/Products/addWeight";
import AddSize from "./Pages/Products/addSize";
import BannerV1List from "./Pages/Banners/bannerV1List";
import { BannerList2 } from "./Pages/Banners/bannerList2";
import { BlogList } from "./Pages/Blog";
import LoadingBar from "react-top-loading-bar";
import BannersHub from "./Pages/BannersHub";
import CouponsPage from "./Pages/Coupons";
import GoMarketAdminPage from "./Pages/GoMarket";
import GoMarketStoreProfile from "./Pages/GoMarketStoreProfile";
import StoreOperations from "./Pages/QuickCommerce/StoreOperations";
import RidersPage from "./Pages/Riders";
import CommerceSettings from "./Pages/CommerceSettings";
import CommissionConfigPage from "./Pages/CommissionConfig";
import OrderSoundNotifier from "./Components/OrderSoundNotifier";
import PwaInstallBanner from "./Components/PwaInstallPrompt";
import MobileBottomNav from "./Components/MobileBottomNav";

const SELLER_ROLES = ['SELLER', 'MARKET_SELLER', 'GROCERY_SELLER', 'RESTAURANT_SELLER', 'FASHION_SELLER', 'ELECTRONICS_SELLER', 'MEDICAL_SELLER', 'BEAUTY_SELLER', 'HOME_KITCHEN_SELLER', 'GIFTS_TOYS_SELLER', 'BOOKS_STATIONERY_SELLER', 'JEWELLERY_SELLER', 'HARDWARE_SELLER', 'AUTOMOBILE_SELLER'];
const isSellerRole = (role) => SELLER_ROLES.includes(role);
const ALLOWED_ROLES = ['ADMIN', 'VICE_ADMIN', 'SELLER', 'MARKET_SELLER', 'GROCERY_SELLER', 'RESTAURANT_SELLER', 'FASHION_SELLER', 'ELECTRONICS_SELLER', 'MEDICAL_SELLER', 'BEAUTY_SELLER', 'HOME_KITCHEN_SELLER', 'GIFTS_TOYS_SELLER', 'BOOKS_STATIONERY_SELLER', 'JEWELLERY_SELLER', 'HARDWARE_SELLER', 'AUTOMOBILE_SELLER', 'DELIVERY_RIDER'];
const isAllowedRole = (role) => ALLOWED_ROLES.includes(role);

const MyContext = createContext();

const crispAdminTheme = createTheme({
  shape: { borderRadius: 5 },
  components: {
    MuiPaper: { styleOverrides: { root: { borderRadius: 6 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 6 } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 6 } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 4, textTransform: 'none' } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 4 } } },
    MuiChip: { styleOverrides: { root: { borderRadius: 4 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 5 } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 5 } } },
    MuiPopover: { styleOverrides: { paper: { borderRadius: 5 } } },
    MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 4 } } },
  },
});

/* ══════════════════════════════════════════
   GLOBAL LOADER — shown while user data loads
══════════════════════════════════════════ */
const GlobalLoader = () => (
  <div style={{
    position: 'fixed', inset: 0,
    background: 'radial-gradient(circle at 18% 20%, rgba(99,102,241,0.10), transparent 42%), radial-gradient(circle at 82% 80%, rgba(236,72,153,0.10), transparent 42%), #f8fafc',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    zIndex: 9999,
  }}>
    <div style={{
      background: 'rgba(255,255,255,0.95)', borderRadius: 6,
      padding: '32px 36px', boxShadow: '0 20px 56px rgba(79,70,229,0.14)',
      border: '1px solid rgba(99,102,241,0.14)',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
    }}>
      <div style={{ position: 'relative', width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%', padding: 3.5,
          background: 'conic-gradient(from 0deg, #6366f1, #ec4899, #ff6b2b, #10b981, #06b6d4, #6366f1)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor', maskComposite: 'exclude',
          animation: 'zdAdminSpin 1.15s linear infinite',
        }} />
        <div style={{
          width: 52, height: 52, borderRadius: 5,
          background: '#000000', color: '#ffffff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26, fontWeight: 900, letterSpacing: '-0.04em',
          boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
        }}>Z</div>
      </div>

      <div style={{
        width: 170, height: 4, background: '#eef2ff',
        borderRadius: 4, overflow: 'hidden', marginBottom: 12,
      }}>
        <div style={{
          height: '100%', borderRadius: 4,
          background: 'linear-gradient(90deg, #ff6b2b, #ec4899, #6366f1, #10b981)',
          animation: 'loadBar 1.3s ease-in-out infinite',
        }} />
      </div>

      <p style={{ fontSize: 13.5, color: '#0f172a', fontWeight: 700, margin: 0 }}>
        Loading ZeeDaddy Command Center…
      </p>
      <p style={{ fontSize: 11, color: '#64748b', fontWeight: 600, margin: '4px 0 0' }}>
        Verifying workspace permissions
      </p>
    </div>

    <style>{`
      @keyframes zdAdminSpin { to { transform: rotate(360deg); } }
      @keyframes loadBar {
        0% { width: 0%; margin-left: 0%; }
        50% { width: 70%; margin-left: 15%; }
        100% { width: 0%; margin-left: 100%; }
      }
    `}</style>
  </div>
);

/* ══════════════════════════════════════════
   SELLER PENDING SCREEN
   Shown when a user signed up but admin hasn't
   granted SELLER role yet.
══════════════════════════════════════════ */
const SellerPendingScreen = ({ userData, onSignOut }) => {
  const initials = userData?.name
    ? userData.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div style={{
      minHeight: '100vh', background: '#f8fafc',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6,
        padding: '44px 36px', maxWidth: 460, width: '100%', textAlign: 'center',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
      }}>
        {/* Avatar */}
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26, fontWeight: 800, color: '#fff',
          margin: '0 auto 20px',
          boxShadow: '0 4px 18px rgba(99,102,241,0.35)',
        }}>
          {initials}
        </div>

        {/* Pending badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: '#fef3c7', color: '#92400e',
          padding: '5px 14px', borderRadius: 4, fontSize: 12, fontWeight: 700,
          border: '1px solid #fde68a', marginBottom: 20,
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%', background: '#f59e0b',
            display: 'inline-block',
            animation: 'blink 1.2s ease-in-out infinite',
          }} />
          Awaiting Approval
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: '0 0 10px' }}>
          Account Under Review
        </h1>

        <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, margin: '0 0 28px' }}>
          Hi <strong style={{ color: '#111827' }}>{userData?.name || 'there'}</strong>! Your seller account has been created successfully.
          Our admin team is reviewing your application and will grant access soon.
        </p>

        {/* Steps */}
        <div style={{
          background: '#f9fafb', border: '1px solid #e5e7eb',
          borderRadius: 5, padding: '16px 20px',
          marginBottom: 28, textAlign: 'left',
        }}>
          {[
            { done: true, label: 'Account created', sub: 'Your account is registered' },
            { done: true, label: 'Email verified', sub: 'Identity confirmed' },
            { done: false, label: 'Admin approval', sub: 'Waiting for role assignment', active: true },
            { done: false, label: 'Full dashboard access', sub: 'Products, orders, wallet & more' },
          ].map((step, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', gap: 12,
              paddingBottom: i < 3 ? 14 : 0,
              borderBottom: i < 3 ? '1px solid #f3f4f6' : 'none',
              marginBottom: i < 3 ? 14 : 0,
            }}>
              {/* Step icon */}
              <div style={{
                width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: step.done ? '#dcfce7' : step.active ? '#fef3c7' : '#f3f4f6',
                fontSize: 13,
              }}>
                {step.done ? '✓' : step.active ? '⏳' : '○'}
              </div>
              <div>
                <div style={{
                  fontSize: 13, fontWeight: 600,
                  color: step.done ? '#15803d' : step.active ? '#92400e' : '#9ca3af',
                }}>
                  {step.label}
                </div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 1 }}>{step.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Email info */}
        <div style={{
          background: '#eff6ff', border: '1px solid #bfdbfe',
          borderRadius: 5, padding: '12px 16px',
          fontSize: 13, color: '#1e40af',
          display: 'flex', alignItems: 'center', gap: 8,
          marginBottom: 28,
        }}>
          <span style={{ fontSize: 16 }}>📧</span>
          <span>
            We'll notify you at <strong>{userData?.email}</strong> once approved.
          </span>
        </div>

        {/* Logout button */}
        <button
          onClick={onSignOut}
          style={{
            width: '100%', background: '#111827', color: '#fff',
            border: 'none', borderRadius: 4, padding: '12px 24px',
            fontSize: 14, fontWeight: 700, cursor: 'pointer',
          }}
        >
          Sign out
        </button>

        <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 14 }}>
          Need help? Contact support or reach out to your admin directly.
        </p>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
};

/* ══════════════════════════════════════════
   PERSISTENT AUTH LAYOUT (<Outlet />)
   Header & Sidebar stay mounted across navigation;
   page content transitions smoothly with ZeeDaddy logo
══════════════════════════════════════════ */
const RouteTransitionLogo = ({ visible, sidebarOffset }) => (
  <div
    className={`zd-route-overlay${visible ? ' show' : ''}`}
    style={{ left: sidebarOffset }}
    aria-hidden={!visible}
  >
    <div className="zd-route-card">
      <div className="zd-route-ring-wrap">
        <div className="zd-route-ring" />
        <img
          src="/zeedaddy-favicon.svg?v=2"
          alt="ZeeDaddy"
          className="zd-route-logo"
        />
      </div>
      <span className="zd-route-brand">ZeeDaddy</span>
      <div className="zd-route-bar"><span /></div>
    </div>
  </div>
);

const RequireAuthLayout = () => {
  const { isLogin, isSidebarOpen, windowWidth, setProgress, isOpenFullScreenPanel } = useContext(MyContext);
  const location = useLocation();
  const hasToken = Boolean(localStorage.getItem('accessToken'));
  const isFirstRender = useRef(true);
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    document.body.classList.remove('zd-scroll-hide');
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }
    setIsNavigating(true);
    setProgress?.(35);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const doneTimer = window.setTimeout(() => {
      setIsNavigating(false);
      setProgress?.(100);
    }, 280);

    return () => window.clearTimeout(doneTimer);
  }, [location.pathname, setProgress]);

  useEffect(() => {
    if (isSidebarOpen && windowWidth < 992) {
      document.body.classList.remove('zd-scroll-hide');
    }
  }, [isSidebarOpen, windowWidth]);

  useEffect(() => {
    if (!isOpenFullScreenPanel?.open) {
      document.querySelectorAll('.zd-dialog-scroll-hide').forEach((el) => {
        el.classList.remove('zd-dialog-scroll-hide');
      });
    }
  }, [isOpenFullScreenPanel?.open]);

  if (!isLogin && !hasToken) {
    return <Navigate to="/login" replace />;
  }

  const isDesktopOpen = isSidebarOpen && windowWidth >= 992;
  const sidebarOffset = isDesktopOpen ? '20%' : '0px';

  return (
    <section className="main">
      <Header />
      <div className="contentMain flex">
        <div
          className={`sidebarWrapper ${
            windowWidth >= 992
              ? isSidebarOpen
                ? 'w-[20%] overflow-hidden'
                : 'w-[0px] opacity-0 invisible overflow-hidden'
              : ''
          } transition-all`}
        >
          <Sidebar />
        </div>
        <div
          className="contentRight py-4 px-5 transition-all"
          style={{ width: isDesktopOpen ? '80%' : '100%' }}
        >
          <div key={location.pathname} className="zd-route-stage">
            <Outlet />
          </div>
        </div>
      </div>
      <MobileBottomNav />
      <RouteTransitionLogo visible={isNavigating} sidebarOffset={sidebarOffset} />
    </section>
  );
};

const PublicOnlyRoute = ({ children }) => {
  const { isLogin, userData } = useContext(MyContext);
  if (isLogin && userData && isAllowedRole(userData.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const NonRiderRoute = ({ message, children }) => {
  const { userData } = useContext(MyContext);
  if (userData?.role === 'DELIVERY_RIDER') {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#111827', marginBottom: 12 }}>
          Access Denied
        </h2>
        <p style={{ fontSize: 14, color: '#6b7280' }}>{message}</p>
      </div>
    );
  }
  return children;
};

const AdminOnlyRoute = ({ message, children }) => {
  const { userData } = useContext(MyContext);
  if (userData?.role !== 'ADMIN') {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: '#111827', marginBottom: 12 }}>
          Access Denied
        </h2>
        <p style={{ fontSize: 14, color: '#6b7280' }}>{message}</p>
      </div>
    );
  }
  return children;
};

/* ══════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════ */
function App() {
  const [isSidebarOpen, setisSidebarOpen] = useState(true);
  const [isLogin, setIsLogin] = useState(() => Boolean(localStorage.getItem('accessToken')));
  const [userData, setUserData] = useState(null);
  const [address, setAddress] = useState([]);
  const [catData, setCatData] = useState([]);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [sidebarWidth, setSidebarWidth] = useState(18);
  const [progress, setProgress] = useState(0);
  const [isAppLoading, setIsAppLoading] = useState(() => Boolean(localStorage.getItem('accessToken')));

  const [isOpenFullScreenPanel, setIsOpenFullScreenPanel] = useState({
    open: false,
    id: '',
  });

  useEffect(() => {
    if (windowWidth < 992) {
      setisSidebarOpen(false);
      setSidebarWidth(100);
    } else {
      setSidebarWidth(18);
    }
  }, [windowWidth]);

  useEffect(() => {
    if (userData?.role !== 'ADMIN') {
      const handler = (e) => e.preventDefault();
      document.addEventListener('contextmenu', handler);
      return () => document.removeEventListener('contextmenu', handler);
    }
  }, [userData]);

  const alertBox = useCallback((type, msg) => {
    if (type === 'success') toast.success(msg);
    if (type === 'error') toast.error(msg);
  }, []);

  const clearAuthStorage = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userIdentifier');
    localStorage.removeItem('userMaskedEmail');
    localStorage.removeItem('actionType');
  }, []);

  const completeLogin = useCallback((authData = {}) => {
    const accessToken = authData?.accesstoken || authData?.accessToken || '';
    const refreshToken = authData?.refreshToken || '';
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userIdentifier');
    localStorage.removeItem('userMaskedEmail');
    localStorage.removeItem('actionType');
    if (authData?.user) setUserData(authData.user);
    setIsLogin(true);
    setIsAppLoading(false);
  }, []);

  const logout = useCallback((navigateFn) => {
    const token = localStorage.getItem('accessToken') || '';
    const refreshToken = localStorage.getItem('refreshToken') || '';
    const apiUrl = import.meta.env.VITE_API_URL || '';

    // Immediately clear client state so logout is instant and flicker-free
    clearAuthStorage();
    setIsOpenFullScreenPanel({ open: false, id: '' });
    setUserData(null);
    setIsLogin(false);
    setIsAppLoading(false);
    toast.success('Logged out successfully');

    if (typeof navigateFn === 'function') {
      navigateFn('/login', { replace: true });
    }

    // Best-effort backend session revoke in background
    fetch(`${apiUrl}/api/user/logout?refreshToken=${encodeURIComponent(refreshToken)}`, {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'include',
    }).catch(() => {});
  }, [clearAuthStorage]);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setIsLogin(false);
      setIsAppLoading(false);
      return;
    }

    // If userData was already hydrated by completeLogin, don't flash global loader
    if (!userData) setIsAppLoading(true);
    let cancelled = false;

    fetchDataFromApi('/api/user/user-details')
      .then((res) => {
        if (cancelled) return;
        const authFailed =
          res?.status === 401 ||
          res?.response?.status === 401 ||
          res?.message === 'You have not login' ||
          res?.response?.data?.message === 'You have not login';
        if (authFailed) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setUserData(null);
          setIsLogin(false);
          alertBox('error', 'Your session has expired. Please login again.');
        } else if (res?.data) {
          setUserData(res.data);
          setIsLogin(true);
        }
      })
      .catch(() => {
        if (!cancelled && !userData) {
          setIsLogin(false);
        }
      })
      .finally(() => {
        if (!cancelled) setIsAppLoading(false);
      });

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLogin]);

  const getCat = useCallback(() => {
    fetchDataFromApi('/api/category').then((res) => setCatData(res?.data));
  }, []);

  useEffect(() => {
    getCat();
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [getCat]);

  const values = useMemo(() => ({
    isSidebarOpen, setisSidebarOpen,
    isLogin, setIsLogin,
    completeLogin,
    logout,
    isOpenFullScreenPanel, setIsOpenFullScreenPanel,
    alertBox,
    setUserData, userData,
    setAddress, address,
    catData, setCatData, getCat,
    windowWidth,
    setSidebarWidth, sidebarWidth,
    setProgress, progress,
  }), [
    isSidebarOpen, isLogin, completeLogin, logout,
    isOpenFullScreenPanel, alertBox, userData, address,
    catData, getCat, windowWidth, sidebarWidth, progress,
  ]);

  const isSellerPending = (
    userData !== null &&
    !isAllowedRole(userData?.role)
  );

  // Smart scroll auto-hide for ALL top fixed/sticky bars (window + fullscreen modals)
  useEffect(() => {
    let lastY = window.scrollY || 0;
    let rafId = null;
    const modalLastTop = new WeakMap();

    const onWindowScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        const delta = y - lastY;

        if (isSidebarOpen && windowWidth < 992) {
          document.body.classList.remove('zd-scroll-hide');
          lastY = y;
          return;
        }
        if (y <= 44 || delta < -6) {
          document.body.classList.remove('zd-scroll-hide');
        } else if (y > 56 && delta > 8) {
          document.body.classList.add('zd-scroll-hide');
        }
        lastY = y;
      });
    };

    const onModalScroll = (e) => {
      const target = e.target;
      if (!target || typeof target.scrollTop !== 'number') return;
      const dialog = target.closest?.('.hd-dialog');
      if (!dialog) return;
      // Ignore small inner widgets / dropdown menus
      if (target !== dialog && target.clientHeight < 260) return;

      const prev = modalLastTop.get(target) ?? 0;
      const cur = target.scrollTop;
      const delta = cur - prev;
      if (cur <= 36 || delta < -6) {
        dialog.classList.remove('zd-dialog-scroll-hide');
      } else if (cur > 52 && delta > 8) {
        dialog.classList.add('zd-dialog-scroll-hide');
      }
      modalLastTop.set(target, cur);
    };

    window.addEventListener('scroll', onWindowScroll, { passive: true });
    document.addEventListener('scroll', onModalScroll, true);
    return () => {
      window.removeEventListener('scroll', onWindowScroll);
      document.removeEventListener('scroll', onModalScroll, true);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.body.classList.remove('zd-scroll-hide');
    };
  }, [isSidebarOpen, windowWidth]);

  // Global pure-CSS click spinner feedback on buttons & interactive links
  useEffect(() => {
    const timers = new WeakMap();
    const handleClick = (e) => {
      const target = e.target?.closest?.(
        'button:not([disabled]):not([data-no-spin="true"]), a.dash-qa-card, a.va-hero-btn'
      );
      if (!target) return;
      if (target.dataset?.noSpin === 'true') return;
      // Skip MUI pagination, switches, icon-only tiny buttons, and already-spinning buttons
      if (
        target.classList.contains('MuiPaginationItem-root') ||
        target.classList.contains('MuiIconButton-root') ||
        target.classList.contains('sb-close') ||
        target.classList.contains('sb-search-clr') ||
        target.classList.contains('sb-item') ||
        target.classList.contains('sb-subitem') ||
        target.classList.contains('sb-qbtn') ||
        target.querySelector('.MuiCircularProgress-root, .ak-spin, .zd-inline-spin, .zd-sb-spin')
      ) {
        return;
      }
      const rect = target.getBoundingClientRect();
      const labelText = (target.textContent || '').trim();
      if (rect.width < 46 && !labelText) return;

      target.classList.add('zd-btn-clicking');
      const prev = timers.get(target);
      if (prev) window.clearTimeout(prev);
      const t = window.setTimeout(() => {
        target.classList.remove('zd-btn-clicking');
      }, 360);
      timers.set(target, t);
    };
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  const router = useMemo(() => createBrowserRouter([
    { path: '/login', element: <PublicOnlyRoute><Login /></PublicOnlyRoute> },
    { path: '/sign-up', element: <PublicOnlyRoute><SignUp /></PublicOnlyRoute> },
    { path: '/forgot-password', element: <PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute> },
    { path: '/verify-account', element: <PublicOnlyRoute><VerifyAccount /></PublicOnlyRoute> },
    { path: '/change-password', element: <PublicOnlyRoute><ChangePassword /></PublicOnlyRoute> },

    {
      element: <RequireAuthLayout />,
      children: [
        { path: '/', element: <Dashboard /> },
        {
          path: '/products',
          element: (
            <NonRiderRoute message="Delivery riders don't have access to the products page.">
              <Products />
            </NonRiderRoute>
          ),
        },
        {
          path: '/product/:id',
          element: (
            <NonRiderRoute message="Delivery riders don't have access to product details.">
              <ProductDetails />
            </NonRiderRoute>
          ),
        },
        {
          path: '/product-viewer/:id',
          element: (
            <NonRiderRoute message="Delivery riders don't have access to product viewer.">
              <ProductViewer />
            </NonRiderRoute>
          ),
        },
        {
          path: '/product/addRams',
          element: (
            <NonRiderRoute message="Delivery riders don't have access to this page.">
              <AddRAMS />
            </NonRiderRoute>
          ),
        },
        {
          path: '/product/addWeight',
          element: (
            <NonRiderRoute message="Delivery riders don't have access to this page.">
              <AddWeight />
            </NonRiderRoute>
          ),
        },
        {
          path: '/product/addSize',
          element: (
            <NonRiderRoute message="Delivery riders don't have access to this page.">
              <AddSize />
            </NonRiderRoute>
          ),
        },
        { path: '/orders', element: <Orders /> },
        {
          path: '/order-analytics',
          element: (
            <AdminOnlyRoute message="Only administrators can access order analytics.">
              <OrderAnalytics />
            </AdminOnlyRoute>
          ),
        },
        { path: '/users', element: <Users /> },
        { path: '/riders', element: <RidersPage /> },
        { path: '/reviews', element: <Reviewpage /> },
        { path: '/commerce-settings', element: <CommerceSettings /> },
        {
          path: '/commission-configuration',
          element: (
            <AdminOnlyRoute message="Only administrators can access commission configuration.">
              <CommissionConfigPage />
            </AdminOnlyRoute>
          ),
        },
        { path: '/coupons', element: <CouponsPage /> },
        { path: '/category/list', element: <CategoryList /> },
        { path: '/subCategory/list', element: <SubCategoryList /> },
        { path: '/homeSlider/list', element: <HomeSliderBanners /> },
        { path: '/bannerV1/list', element: <BannerV1List /> },
        { path: '/bannerlist2/List', element: <BannerList2 /> },
        { path: '/banners/management', element: <BannersHub /> },
        { path: '/banners/sidebar', element: <Navigate to="/bannerV1/list" replace /> },
        { path: '/banners/category', element: <Navigate to="/bannerlist2/List" replace /> },
        { path: '/banners/offer', element: <Navigate to="/bannerV1/list" replace /> },
        { path: '/banners/footer', element: <Navigate to="/bannerlist2/List" replace /> },
        { path: '/slider/deals', element: <Navigate to="/homeSlider/list" replace /> },
        { path: '/slider/featured', element: <Navigate to="/homeSlider/list" replace /> },
        { path: '/go-market/:resource', element: <GoMarketAdminPage /> },
        { path: '/seller/go-market/shop', element: <GoMarketStoreProfile /> },
        { path: '/seller/go-market/restaurant', element: <GoMarketStoreProfile /> },
        { path: '/seller/store-profile', element: <StoreProfile /> },
        { path: '/seller/store-ops', element: <StoreOperations /> },
        { path: '/wallet/transactions', element: <WalletPage /> },
        { path: '/blog/list', element: <BlogList /> },
        { path: '/blog/List', element: <BlogList /> },
        { path: '/blog/add', element: <AddBlog /> },
        { path: '/profile', element: <Profile /> },
        { path: '/manageLogo', element: <ManageLogo /> },
        { path: '/logo/manage', element: <ManageLogo /> },
      ],
    },
  ]), []);

  return (
    <ThemeProvider theme={crispAdminTheme}>
    <MyContext.Provider value={values}>

      {isAppLoading && <GlobalLoader />}

      {!isAppLoading && isSellerPending && isLogin && (
        <SellerPendingScreen userData={userData} onSignOut={() => logout()} />
      )}

      {!isAppLoading && (!isLogin || !isSellerPending) && (
        <>
          <RouterProvider router={router} />
        </>
      )}

      <LoadingBar
        color="#7c3aed"
        progress={progress}
        onLoaderFinished={() => setProgress(0)}
        className="topLoadingBar"
        height={3.5}
      />
      <OrderSoundNotifier />
      <PwaInstallBanner />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontSize: 13,
            fontWeight: 600,
            borderRadius: 5,
            boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
          },
        }}
      />
    </MyContext.Provider>
    </ThemeProvider>
  );
}

export default App;
export { MyContext };
