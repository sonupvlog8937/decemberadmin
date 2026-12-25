import React, { Suspense, useContext } from "react";
import "./style.css";
import "./dashboard-theme.css";
import { MyContext } from "../../App";

const AdminDashboard = React.lazy(() => import("./panels/AdminDashboard"));
const ViceAdminDashboard = React.lazy(() => import("./panels/ViceAdminDashboard"));
const SellerDashboard = React.lazy(() => import("./panels/SellerDashboard"));
const RiderDashboard = React.lazy(() => import("./panels/RiderDashboard"));
const QuickCommerceDashboard = React.lazy(() => import("../QuickCommerce/QuickCommerceDashboard"));

const SELLER_ROLES = [
  "SELLER", "MARKET_SELLER", "GROCERY_SELLER", "RESTAURANT_SELLER",
  "FASHION_SELLER", "ELECTRONICS_SELLER", "MEDICAL_SELLER", "BEAUTY_SELLER",
  "HOME_KITCHEN_SELLER", "GIFTS_TOYS_SELLER", "BOOKS_STATIONERY_SELLER",
  "JEWELLERY_SELLER", "HARDWARE_SELLER", "AUTOMOBILE_SELLER",
];

const GO_MARKET_SHOP_SELLERS = [
  "GROCERY_SELLER", "FASHION_SELLER", "ELECTRONICS_SELLER", "MEDICAL_SELLER",
  "BEAUTY_SELLER", "HOME_KITCHEN_SELLER", "GIFTS_TOYS_SELLER", "BOOKS_STATIONERY_SELLER",
  "JEWELLERY_SELLER", "HARDWARE_SELLER", "AUTOMOBILE_SELLER",
];

const DashboardFallback = () => (
  <div className="dash-suspense-skel dx">
    <div className="stat-card__skel dash-suspense-hero" />
    <div className="dash-suspense-grid">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div key={n} className="stat-card__skel dash-suspense-box" />
      ))}
    </div>
  </div>
);

const Dashboard = () => {
  const context = useContext(MyContext);
  const role = context?.userData?.role;

  const isDeliveryRider = role === "DELIVERY_RIDER";
  const isViceAdmin = role === "VICE_ADMIN";
  const isQuickCommerceSeller =
    GO_MARKET_SHOP_SELLERS.includes(role) || role === "RESTAURANT_SELLER";
  const isSellerPanel = SELLER_ROLES.includes(role);

  let Panel = AdminDashboard;
  if (isDeliveryRider) Panel = RiderDashboard;
  else if (isQuickCommerceSeller) Panel = QuickCommerceDashboard;
  else if (isSellerPanel) Panel = SellerDashboard;
  else if (isViceAdmin) Panel = ViceAdminDashboard;

  return (
    <Suspense fallback={<DashboardFallback />}>
      <Panel />
    </Suspense>
  );
};

export default Dashboard;
