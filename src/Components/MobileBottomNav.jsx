import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RxDashboard } from 'react-icons/rx';
import { RiProductHuntLine } from 'react-icons/ri';
import { IoBagCheckOutline, IoWalletOutline } from 'react-icons/io5';
import { TbChartLine } from 'react-icons/tb';
import { FiMenu, FiPlus, FiUsers, FiUser } from 'react-icons/fi';
import { MdLocalOffer } from 'react-icons/md';
import { MyContext } from '../App';

const GO_MARKET_SHOP_SELLERS = [
  'GROCERY_SELLER', 'FASHION_SELLER', 'ELECTRONICS_SELLER', 'MEDICAL_SELLER',
  'BEAUTY_SELLER', 'HOME_KITCHEN_SELLER', 'GIFTS_TOYS_SELLER',
  'BOOKS_STATIONERY_SELLER', 'JEWELLERY_SELLER', 'HARDWARE_SELLER', 'AUTOMOBILE_SELLER',
];
const SELLER_ROLES = ['SELLER', 'MARKET_SELLER', 'RESTAURANT_SELLER', ...GO_MARKET_SHOP_SELLERS];

const CSS = `
.zd-mbn {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 49;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: center;
  padding: 5px 4px calc(5px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: saturate(1.4) blur(14px);
  -webkit-backdrop-filter: saturate(1.4) blur(14px);
  border-top: 1px solid #e2e8f0;
  box-shadow: 0 -8px 26px -14px rgba(15, 23, 42, 0.22);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
  will-change: transform;
}
.zd-mbn::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2px;
  background: linear-gradient(90deg, #4f46e5, #a855f7, #ec4899, #f97316, #10b981, #0ea5e9);
  pointer-events: none;
}
body.zd-scroll-hide .zd-mbn {
  transform: translateY(115%);
  opacity: 0;
  pointer-events: none;
}
.zd-mbn-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 44px;
  padding: 4px 2px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #64748b;
  font-size: 9.5px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.16s ease, background 0.16s ease, transform 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}
.zd-mbn-item:active {
  transform: scale(0.94);
}
.zd-mbn-ico {
  width: 26px;
  height: 22px;
  display: grid;
  place-items: center;
  border-radius: 4px;
  font-size: 17px;
  transition: background 0.18s ease, color 0.18s ease;
}
.zd-mbn-item.active {
  color: #4f46e5;
}
.zd-mbn-item.active .zd-mbn-ico {
  background: linear-gradient(135deg, #eef2ff, #fdf2f8);
  color: #4f46e5;
}
.zd-mbn-item.cta .zd-mbn-ico {
  width: 34px;
  height: 28px;
  border-radius: 5px;
  color: #fff;
  background: linear-gradient(135deg, #4f46e5, #7c3aed, #ec4899);
  box-shadow: 0 5px 14px -5px rgba(79, 70, 229, 0.7);
}
.zd-mbn-item.cta {
  color: #4f46e5;
}
@media (min-width: 992px) {
  .zd-mbn { display: none !important; }
}
@media (prefers-reduced-motion: reduce) {
  .zd-mbn { transition: none !important; }
}
`;

const MobileBottomNav = () => {
  const context = useContext(MyContext);
  const location = useLocation();
  const [navTarget, setNavTarget] = useState(null);

  useEffect(() => {
    setNavTarget(null);
  }, [location.pathname]);

  if (!context?.isLogin) return null;

  const role = context?.userData?.role || '';
  const isAdmin = role === 'ADMIN';
  const isViceAdmin = role === 'VICE_ADMIN';
  const isMarketSeller = role === 'MARKET_SELLER';
  const isSeller = SELLER_ROLES.includes(role);
  const isRider = role === 'DELIVERY_RIDER';
  const canManageProducts = isAdmin || (isSeller && !isMarketSeller);

  const openMenu = () => context?.setisSidebarOpen?.(!context?.isSidebarOpen);
  const openAdd = () => context?.setIsOpenFullScreenPanel?.({ open: true, model: 'Add Product' });

  let tabs = [];
  if (isAdmin) {
    tabs = [
      { key: 'home', label: 'Home', to: '/', icon: RxDashboard },
      { key: 'products', label: 'Products', to: '/products', icon: RiProductHuntLine },
      { key: 'orders', label: 'Orders', to: '/orders', icon: IoBagCheckOutline },
      { key: 'analytics', label: 'Analytics', to: '/order-analytics', icon: TbChartLine },
      { key: 'menu', label: 'Menu', icon: FiMenu, onClick: openMenu },
    ];
  } else if (canManageProducts) {
    tabs = [
      { key: 'home', label: 'Home', to: '/', icon: RxDashboard },
      { key: 'products', label: 'Items', to: '/products', icon: RiProductHuntLine },
      { key: 'add', label: 'Add', icon: FiPlus, onClick: openAdd, cta: true },
      { key: 'orders', label: 'Orders', to: '/orders', icon: IoBagCheckOutline },
      { key: 'menu', label: 'Menu', icon: FiMenu, onClick: openMenu },
    ];
  } else if (isMarketSeller) {
    tabs = [
      { key: 'home', label: 'Home', to: '/', icon: RxDashboard },
      { key: 'orders', label: 'Orders', to: '/orders', icon: IoBagCheckOutline },
      { key: 'coupons', label: 'Offers', to: '/coupons', icon: MdLocalOffer },
      { key: 'riders', label: 'Riders', to: '/riders', icon: FiUsers },
      { key: 'menu', label: 'Menu', icon: FiMenu, onClick: openMenu },
    ];
  } else if (isViceAdmin) {
    tabs = [
      { key: 'home', label: 'Home', to: '/', icon: RxDashboard },
      { key: 'orders', label: 'Orders', to: '/orders', icon: IoBagCheckOutline },
      { key: 'users', label: 'Users', to: '/users', icon: FiUsers },
      { key: 'profile', label: 'Profile', to: '/profile', icon: FiUser },
      { key: 'menu', label: 'Menu', icon: FiMenu, onClick: openMenu },
    ];
  } else if (isRider) {
    tabs = [
      { key: 'home', label: 'Home', to: '/', icon: RxDashboard },
      { key: 'orders', label: 'Deliveries', to: '/orders', icon: IoBagCheckOutline },
      { key: 'wallet', label: 'Wallet', to: '/wallet/transactions', icon: IoWalletOutline },
      { key: 'profile', label: 'Profile', to: '/profile', icon: FiUser },
      { key: 'menu', label: 'Menu', icon: FiMenu, onClick: openMenu },
    ];
  } else {
    tabs = [
      { key: 'home', label: 'Home', to: '/', icon: RxDashboard },
      { key: 'orders', label: 'Orders', to: '/orders', icon: IoBagCheckOutline },
      { key: 'profile', label: 'Profile', to: '/profile', icon: FiUser },
      { key: 'menu', label: 'Menu', icon: FiMenu, onClick: openMenu },
    ];
  }

  const isActive = (to) => (to === '/' ? location.pathname === '/' : location.pathname.startsWith(to));

  const onTabNav = (to) => {
    if (to && to !== location.pathname) {
      setNavTarget(to);
      window.setTimeout(() => setNavTarget((c) => (c === to ? null : c)), 500);
    }
  };

  return (
    <>
      <style>{CSS}</style>
      <nav
        className="zd-mbn"
        aria-label="Mobile navigation"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          if (tab.onClick) {
            return (
              <button
                key={tab.key}
                type="button"
                data-no-spin="true"
                className={`zd-mbn-item${tab.cta ? ' cta' : ''}${tab.key === 'menu' && context?.isSidebarOpen ? ' active' : ''}`}
                onClick={tab.onClick}
              >
                <span className="zd-mbn-ico">
                  <Icon />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          }
          const active = isActive(tab.to);
          const loading = navTarget === tab.to;
          return (
            <Link
              key={tab.key}
              to={tab.to}
              data-no-spin="true"
              className={`zd-mbn-item${active ? ' active' : ''}`}
              onClick={() => onTabNav(tab.to)}
            >
              <span className="zd-mbn-ico">
                {loading ? <span className="zd-inline-spin" style={{ width: 14, height: 14 }} /> : <Icon />}
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default MobileBottomNav;
